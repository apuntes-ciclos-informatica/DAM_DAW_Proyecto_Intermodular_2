# Módulo 5. Defensa y Seguridad: Patrones de Resiliencia

En sistemas distribuidos, el fallo no es una excepción, es la norma.
**Resiliencia** es la capacidad de recibir un golpe y seguir de pie (o caer con elegancia).

## 1. Circuit Breaker (El Fusible)

> [!TIP] Analogía: El Fusible
> **El Problema:** El servicio de Pagos se cae. Tu tienda sigue enviándole peticiones. Un fallo tumba todo el sistema (Efecto Dominó).
> **La Solución:** Poner un "Fusible".
> 1.  **Cerrado (Todo bien):** Las peticiones pasan.
> 2.  **Abierto (Saltó el plomo):** Si detectamos errores, cortamos el cable. Fail Fast.
> 3.  **Medio-Abierto (Prueba):** Dejamos pasar una petición para ver si ya funciona.

### Estrategias de Implementación

:::: tabs

== DAM (Móvil - Kotlin)

**Contexto:**
En el móvil, si el servidor no responde, la App no debe quedarse bloqueada mostrando un "Spinner" infinito.
Usamos un Circuit Breaker para detectar rápido que no hay conexión y mostrar una pantalla de "Modo Offline" inmediata.

::: details Ver Implementación
```kotlin
// Pseudo-código simplificado
class PaymentRepository {
    var fallos = 0
    var estado = "CERRADO"

    fun pagar(cantidad: Double) {
        // 1. Fail Fast: Si está roto, ni lo intentes
        if (estado == "ABIERTO") {
            throw Exception("Servicio no disponible, intenta más tarde") 
        }

        try {
            api.realizarPago(cantidad)
            fallos = 0 // Si funciona, reseteamos contador
        } catch (e: Exception) {
            fallos++
            if (fallos >= 5) {
                estado = "ABIERTO" // ¡Saltó el plomo!
                iniciarTemporizadorDeReinicio() // Esperar 1 min antes de probar (Medio-Abierto)
            }
            throw e
        }
    }
}
```
**Ventaja:** El usuario recibe un mensaje de error inmediato en milisegundos en lugar de esperar 30s de timeout.
:::

== DAW (Frontend - JS)

**Contexto:**
Si una API externa (ej. Google Maps) va lenta, puede congelar tu web entera si la llamas en el hilo principal.
Un Circuit Breaker en el cliente JS protege la experiencia de usuario.

::: details Ver Implementación (Concepto)
```javascript
const FUSIBLE = { estado: "CERRADO", fallos: 0 };
// Nota: En producción usaríamos librerías como 'opossum' o 'axios-retry'.
// Esto es para entender la lógica interna.

async function pedirMapa() {
    if (FUSIBLE.estado === "ABIERTO") return "Mapa no disponible";

    try {
        await fetch("https://maps.google.com/api");
    } catch (e) {
        FUSIBLE.fallos++;
        if (FUSIBLE.fallos > 3) {
            FUSIBLE.estado = "ABIERTO";
            setTimeout(() => FUSIBLE.estado = "CERRADO", 60000); // Reset en 1 min
        }
    }
}
```
:::

== ASIR (Service Mesh - Istio)

**Contexto:**
En un clúster serio, no programamos el Circuit Breaker en cada lenguaje (PHP, Java, Go...).
Dejamos que la infraestructura (Istio/Envoy) lo haga por nosotros.
Configuramos una regla: "Si este servicio falla 5 veces, córtalo".

::: details Ver Configuración (DestinationRule)
```yaml
apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
  name: pagos-circuit-breaker
spec:
  host: servicio-pagos
  trafficPolicy:
    connectionPool:
      http:
        http1MaxPendingRequests: 1
    outlierDetection:
      consecutiveErrors: 5  # Si falla 5 veces
      interval: 10s         # En un intervalo de 10s
      baseEjectionTime: 30s # Echarlo fuera ("Abierto") durante 30s
```
:::

::::

## 2. Bulkhead (Compartimentos Estancos)

> [!TIP] Analogía: El Titanic (Compartimentos Estancos)
> **El Problema:** Un usuario lanza una exportación masiva que consume toda la CPU y hunde la web para todos.
> **La Solución:** Dividir el barco en compartimentos.
> *   "Asigno 2 hilos para PDFs".
> *   "Asigno 20 hilos para usuarios".
> Si la zona de PDFs se inunda, la zona de usuarios sigue flotando.

```mermaid
graph TD
    subgraph Barco ["Servidor Web"]
        subgraph ZonaA ["Zona Usuarios (Pool A)"]
            U1["Usuario 1"]
            U2["Usuario 2"]
            OK["✅ Todo OK"]
        end
        
        subgraph ZonaB ["Zona Reportes (Pool B)"]
            R1["Reporte Masivo"]
            R2["Reporte Masivo"]
            Error["🔥 Saturado / Cola"]
        end
    end
    
    style ZonaA fill:#dfd
    style ZonaB fill:#fdd
    
    Note["El fuego no pasa a la Zona A"] -.-> ZonaB
```

### Estrategias de Implementación

:::: tabs

== ASIR (K8s - Resource Quotas)

**Contexto:**
Kubernetes nos permite limitar los recursos por "Namespace" (zonas del barco).
Podemos crear un namespace `tareas-pesadas` y otro `web-critica`.

::: details Ver Configuración (ResourceQuota)
```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: limite-pdfs
  namespace: tareas-pesadas # <--- Zona peligrosa
spec:
  hard:
    requests.cpu: "2"      # Máximo 2 CPUs totales para PDFs
    requests.memory: "4Gi" # Máximo 4GB RAM
```
Si se lanzan 100 PDFs, los primeros consumirán las 2 CPUs. El resto se quedarán en estado **Pending** (Cola de espera) hasta que se liberen recursos. No dan error, simplemente esperan turno. Mientras tanto, el resto del clúster (Web) tendrá todas las demás CPUs libres.
:::

== DAW (Backend - PHP Workes)

**Contexto:**
En servidores web como PHP-FPM o Apache, tienes un número máximo de "hilos" o "workers".
Si pones todos en el mismo saco, los PDFs lentos ocuparán todos los workers.
Solución: Crear "Pools" separados.

::: details Ver Configuración (Pools PHP-FPM)
```ini
; POOL A: Web rápida (Prioridad)
[www]
pm.max_children = 50 
listen = 127.0.0.1:9000

; POOL B: Reportes lentos (Aislado)
[reports]
pm.max_children = 5  ; Solo 5 procesos a la vez para reportes
listen = 127.0.0.1:9001
```
:::

::::

## 3. Rate Limiting (El Portero de Discoteca)

> [!TIP] Analogía: El Portero de Discoteca
> **El Problema:** Llega el Black Friday y entran 5000 usuarios de golpe. El servidor explota.
> **La Solución:** Poner un límite. "Solo entran 100/seg". El número 101 recibe un portazo (`429 Too Many Requests`).
> Es mejor atender bien a 100 que mal a 5000.

### Estrategias de Implementación

:::: tabs

== ASIR (Nginx Proxy)

**Contexto:**
Nginx es la herramienta estándar para esto.
Usamos `limit_req_zone` para definir un límite de "velocidad" asociado a la IP del cliente.

::: details Ver Configuración (Nginx)
```nginx
# Creamos una zona "login_limit" de 10MB para guardar IPs
# Velocidad máxima: 1 petición por segundo (1r/s)
limit_req_zone $binary_remote_addr zone=login_limit:10m rate=1r/s;

server {
    location /login {
        # Aplicamos el límite con un pequeño margen (burst=5)
        limit_req zone=login_limit burst=5;
        
        proxy_pass http://backend;
    }
}
```
**Resultado:** Si alguien intenta probar contraseñas a lo loco (Fuerza Bruta), Nginx lo bloquea antes de que llegue a tu base de datos.
:::

== DAW (Backend - Laravel Throttle)

**Contexto:**
Los frameworks modernos traen esto de serie. En Laravel se llama middleware `throttle`.

::: details Ver Configuración (Rutas)
```php
// routes/api.php
Route::middleware('auth:api', 'throttle:60,1')->group(function () {
    // El usuario solo puede hacer 60 peticiones por minuto (1 minuto = 1)
    Route::get('/user', function () {
        // ...
    });
});
```
**Headers automáticos:** Laravel añade headers a la respuesta:
*   `X-RateLimit-Limit: 60`
*   `X-RateLimit-Remaining: 59`
:::

::::

## 4. Policies (Reglas VIP)

**Propósito:** Definir quién puede hacer qué, de forma centralizada.

> [!TIP] Analogía: Normas del Club VIP
> No basta con tener entrada (Autenticación). Necesitas cumplir las reglas:
> "¿Llevas zapatos?", "¿Eres mayor de 21?", "¿Estás en la lista?".

### Estrategias de Implementación

:::: tabs

== DAW (Backend - Laravel)

**Contexto:**
En lugar de llenar el controlador de `if`, creamos una **Policy**.

::: details Ver Implementación (Policy)
```php
// PostPolicy.php
public function update(User $user, Post $post) {
    // Solo el autor o el admin pueden editar
    return $user->id === $post->author_id || $user->isAdmin();
}

// PostController.php
public function update(Request $request, Post $post) {
    // Una sola línea para verificar todo.
    // Si falla, lanza excepción 403 Forbidden automáticamente.
    $this->authorize('update', $post);

    // Si pasa, editamos
    $post->update($request->all());
}
```
:::

== ASIR (K8s - RBAC)

**Contexto:**
En K8s, las "Policies" se llaman **RBAC** (Role-Based Access Control).
Podemos definir reglas muy granulares sobre quién puede tocar qué.

::: details Ver Configuración (Role & RoleBinding)
```yaml
# 1. EL ROL (Las Reglas)
kind: Role
metadata:
  name: becario
rules:
- apiGroups: [""]
  resources: ["pods", "logs"]
  verbs: ["get", "list"] # Solo puede VER. No puede borrar (delete).

---
# 2. LA ASIGNACIÓN (El Carnet)
kind: RoleBinding
metadata:
  name: asignar-becario
subjects:
- kind: User
  name: "juan@empresa.com"
roleRef:
  kind: Role
  name: becario
```
:::

::::
