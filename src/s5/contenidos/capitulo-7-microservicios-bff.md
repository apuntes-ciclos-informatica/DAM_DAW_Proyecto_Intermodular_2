# Ecosistemas Distribuidos: Microservicios y BFF

Hemos pasado de tener una sola aplicación gigante (**Monolito**) a tener decenas de pequeños servicios independientes (**Microservicios**).
Esto soluciona problemas de organización, pero introduce un problema nuevo: **La Comunicación**.

## 1. Monolito vs Microservicios

> [!NOTE] Analogía: Navaja Suiza vs Caja de Herramientas
> *   **El Monolito (La Navaja Suiza):** Una sola herramienta que hace todo. Si quieres cambiar la hoja, tienes que refabricar todo.
> *   **Microservicios (La Caja de Herramientas):** Martillo y llave inglesa sueltos. Si se rompe uno, compras otro. Coordinarlos es más difícil.

```mermaid
graph TD
    subgraph Monolito
        Cliente --> App[App Gigante]
        App --> DB[("Base de Datos Única")]
    end

    subgraph Microservicios
        Cliente2[Cliente] --> Gateway
        Gateway --> Usuarios
        Gateway --> Pedidos
        Usuarios --> DB1[("DB Usuarios")]
        Pedidos --> DB2[("DB Pedidos")]
    end
```

> [!CAUTION] EL ERROR NÚMERO 1
> **No compartas la Base de Datos.**
> Cada microservicio debe tener su propia Base de Datos. Si pones 10 microservicios conectándose a la misma BD gigante, has creado un **"Monolito Distribuido"** (lo peor de los dos mundos).

## 2. BFF (Backend For Frontend)

**El Problema:** Tu App Móvil necesita pintar la pantalla de "Inicio". Necesita datos de 3 sitios: Usuario, Pedidos y Recomendaciones.
Si el móvil hace 3 llamadas por 4G/5G:
1.  Gasta mucha batería.
2.  Es lento (latencia).
3.  Recibe datos que no necesita (sobra información).

**La Solución:** Poner un **Conserje (BFF)**.
La App llama al conserje: "Dame lo del inicio".
El conserje (conectado por fibra óptica a los servicios) hace las 3 llamadas, junta todo, quita lo que sobra y le devuelve un paquete perfecto al móvil.

```mermaid
graph TD
    subgraph SIN_BFF ["Sin BFF (Chatty)"]
        M1[Móvil] -->|1. Dame Usuario| S1[Servicio User]
        M1 -->|2. Dame Pedidos| S2[Servicio Orders]
        M1 -->|3. Dame Ofertas| S3[Servicio Offers]
    end

    subgraph CON_BFF ["Con BFF (Optimizado)"]
        M2[Móvil] -->|1. Dame Dashboard| BFF[BFF Conserje]
        BFF --> S1b[Servicio User]
        BFF --> S2b[Servicio Orders]
        BFF --> S3b[Servicio Offers]
    end
    
    style BFF fill:#f96,stroke:#333
```

### Estrategias de Implementación

:::: tabs

== DAM (Móvil - Consumidor)

**Contexto:**
El móvil es el cliente principal del BFF. Para el desarrollador móvil, el BFF es una bendición: en lugar de orquestar 10 llamadas asíncronas y gestionar sus errores, hace **una sola llamada** y recibe un JSON perfectamente formateado para la vista.

::: details Ver Implementación (Llamada Única)
```kotlin
// RESPUESTA MÁGICA DEL BFF
// Ya viene todo masticado. No hay que hacer joins ni transformaciones.
data class DashboardResponse(
    val saludo: String,         // "Hola Juan" (Ya procesado)
    val ofertaDelDia: String,   // Link a la imagen
    val alertas: Int            // Número de notificaciones
)

interface BffApi {
    // Un solo endpoint reemplaza a: 
    // - GET /users/me
    // - GET /orders/alerts
    // - GET /products/offers
    @GET("mobile/dashboard")
    suspend fun getDashboard(): DashboardResponse
}

// VIEWMODEL
fun cargarInicio() {
    viewModelScope.launch {
        // Carga instantánea con una sola petición
        val datos = api.getDashboard()
        _uiState.value = datos
    }
}
```
:::

== DAW (Backend - Creador)

**Contexto:**
El desarrollador Backend crea el BFF. No es una API REST pura (no representa un recurso "Dashboard"), es un **Agregador**.
Típicamente se implementa en Node.js o PHP ligero. Su única misión es llamar a otros, esperar y formatear.

::: details Ver Implementación (Agregador)
```php
class MobileBffController {
    public function __construct(
        private UserClient $users,
        private OrderClient $orders
    ) {}

    public function getDashboard($userId) {
        // 1. Llamadas paralelas (Fan-out) a microservicios internos
        // (Nota: PHP nativo es síncrono. Necesitarías 'ReactPHP' o 'Guzzle Promises' para esto)
        [$usuario, $pedidos] = Promise::all([
             $this->users->get($userId),
             $this->orders->getPending($userId)
        ]);

        // 2. Transformación (Data Shaping)
        // Quitamos datos sensibles o innecesarios para el móvil
        return [
            'saludo' => "Hola " . $usuario['nombre'],
            'alertas' => count($pedidos),
            'ofertaDelDia' => 'https://img.oferta.jpg'
        ];
    }
}
```
:::

== ASIR (Infra - API Gateway)

**Contexto:**
A veces no escribimos código para el BFF, usamos un **API Gateway** configurable (como Kong o Tyk).
Configuras que al llamar a `/mobile/dashboard`, el Gateway haga 3 peticiones internas y fusiona los JSONs usando plantillas.

::: details Ver Configuración (Kong Declarativo)
```yaml
_format_version: "1.1"
services:
- name: mobile-bff
  url: http://localhost:8000
  routes:
  - name: dashboard-route
    paths:
    - /mobile/dashboard
  plugins:
  - name: request-transformer
    config:
      add:
        headers: ["x-client-id: mobile-app"]
  # Algunos gateways avanzados permiten "Response Aggregation" por configuración
```
:::

::::

## 3. Service Discovery (El GPS)

En tu código local llamas a `localhost`. En producción, ¿a qué IP llamas?
Los servidores (Pods) en la nube mueren y nacen. Sus IPs cambian cada minuto.

**Solución:** No uses IPs. Usa nombres.
El **Service Discovery** es la "Agenda de Contactos". Tú preguntas por "Servicio-Pedidos" y él te dice la IP actual.

### Estrategias de Implementación

:::: tabs

== ASIR (Ecosistema K8s)

**Contexto:**
Kubernetes tiene un servidor DNS interno (CoreDNS) que se actualiza automáticamente.
Cuando creas un `Service`, se crea una entrada DNS.
Si un Pod muere y nace otro con otra IP, K8s actualiza el DNS al instante.

::: details Ver Implementación (Service & DNS)
```yaml
# 1. Definimos el Servicio "mis-pedidos"
apiVersion: v1
kind: Service
metadata:
  name: mis-pedidos  # <--- Nombre DNS
spec:
  selector:
    app: pedidos-app
  ports:
    - port: 80

# 2. PRUEBA DE RESOLUCIÓN
# Desde cualquier otro Pod del cluster:
# $ curl http://mis-pedidos
# K8s resuelve "mis-pedidos" -> 10.96.0.10 -> Redirige al Pod correcto
```
**Ventaja:** Para la aplicación, la red es estática (siempre llama al mismo nombre). La complejidad dinámica la gestiona la infraestructura.
:::

== DAW (Service Discovery Manual)

**Contexto:**
Si no usas Kubernetes (ej. máquinas virtuales clásicas), necesitas una herramienta como **Consul** o **Eureka**.
Tu aplicación debe registrarse al arrancar ("Hola, estoy en la IP X") y preguntar al llamar ("¿Dónde está Pedidos?").

::: details Ver Implementación (Cliente Consul PHP)
```php
// 1. Al arrancar la app: REGISTRO (Self-Registration)
$consul->registerService([
    'ID' => 'mi-instancia-1',
    'Name' => 'servicio-usuarios',
    'Address' => '192.168.1.55',
    'Port' => 80
]);

// 2. Al llamar a otro servicio: DESCUBRIMIENTO (Client-Side Discovery)
function llamarPedidos() {
    // Preguntamos al GPS
    $servicios = $consul->getServiceHealth('servicio-pedidos');
    
    // Elegimos uno sano (Load Balancing básico)
    $instancia = $servicios[rand(0, count($servicios)-1)];
    
    // Llamamos a la IP real
    $ip = $instancia['Service']['Address'];
    return http_get("http://$ip/api/pedidos");
}
```
**Nota:** Esto es muy complejo y propenso a errores. Hoy en día preferimos que la infraestructura (K8s/Istio) lo haga por nosotros de forma transparente (Server-Side Discovery).
:::

== DAM (Móvil)

**Contexto:**
Los móviles **NO** usan Service Discovery interno.
El móvil está en una red hostil (4G público). No tiene acceso a la red interna de microservicios.
El móvil siempre apunta a una dirección pública fija (el Gateway o Load Balancer publico), por ejemplo `api.miempresa.com`.
El Discovery ocurre **dentro** del centro de datos, después de que la petición del móvil haya entrado.

::: details Ver Diagrama
```mermaid
graph LR
    Movil["Móvil (4G)"] -->|DNS Público| Gateway[Load Balancer]
    subgraph Red Interna
        Gateway -->|Discovery Interno| MicroservicioA
        Gateway -->|Discovery Interno| MicroservicioB
    end
```
:::

::::
