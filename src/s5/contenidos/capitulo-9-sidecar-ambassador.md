# Patrones de "Compañero": Interceptores y Sidecars

Este módulo trata sobre **Operaciones y Resiliencia**.
No buscamos "clases bonitas". Buscamos inyectar funcionalidad crítica (Logs, Seguridad) sin tocar el código de negocio.

Si tienes que copiar y pegar "Enviar Log" en 50 funciones, algo haces mal.

## 1. Interceptor / Decorator (El Espía)

**Propósito:** Capturar una petición *antes* de que llegue o *después* de que salga.

> [!TIP] Analogía: El Control de Seguridad del Aeropuerto
> Tú (la Petición HTTP) quieres llegar al Avión (el Servidor).
> Antes de llegar, pasas por un arco de seguridad (Interceptor).
> *   Te escanean (Logging).
> *   Te piden el billete (Auth).
> Si todo va bien, pasas. Tú no has tenido que hacer nada.

### Estrategias de Implementación

:::: tabs

== DAM (Móvil - OkHttp)

**Contexto:**
En una App, cada petición al servidor necesita llevar el Token de Usuario (`Authorization: Bearer xyz`).
En lugar de añadir ese header manualmente en las 50 llamadas de la API, usamos un **Interceptor**.

::: details Ver Implementación (Interceptor Auth)
```kotlin
class AuthInterceptor(val token: String) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        // 1. Interceptamos la petición original (que viene vacía)
        val original = chain.request()
        
        // 2. La clonamos y le pegamos el Token
        val nuevaPeticion = original.newBuilder()
            .header("Authorization", "Bearer $token")
            .build()
            
        // 3. Dejamos que siga su camino hacia internet
        return chain.proceed(nuevaPeticion)
    }
}

// Uso: Se añade UNA VEZ al cliente HTTP. Funciona para siempre.
val client = OkHttpClient.Builder()
    .addInterceptor(AuthInterceptor("mi-token-secreto"))
    .build()
```
:::

== DAW (Backend - Laravel Middleware)

**Contexto:**
Los **Middleware** son capas de cebolla que rodean tu aplicación. La petición HTTP tiene que atravesarlas todas para llegar al controlador.
Son perfectos para: Verificar edad, Comprobar Rol de Admin, o contar visitas.

::: details Ver Implementación (Middleware Edad)
```php
class CheckAgeMiddleware {
    public function handle($request, Closure $next) {
        // 1. Inspección (El arco de seguridad)
        if ($request->input('age') < 18) {
            // Si no cumple, la petición MUERE aquí. El controlador nunca se entera.
            return response("Menores no permitidos", 403);
        }

        // 2. Si pasa, sigue a la siguiente capa (Closure $next)
        return $next($request);
    }
}
```
:::

::::

## 2. Sidecar (El Copiloto)

**Propósito:** Extender la funcionalidad de un contenedor sin tocar su código.

> [!TIP] Analogía: La Moto con Sidecar
> La moto es tu aplicación. El sidecar es un proceso conectado al chasis.
> *   **Aislamiento:** Si el sidecar se rompe, la moto sigue corriendo.
> *   **Políglota:** La moto puede ser Java y el sidecar Go. Comparten el viaje.

### Estrategias de Implementación

:::: tabs

== ASIR (Infraestructura - K8s)

**Contexto:**
Imagina una App Legacy (Java 6) que escribe logs en un fichero `/var/log/app.log` con un formato horrible.
No puedes tocar el código Java (se perdió el código fuente).
¿Solución? Añades un contenedor **Sidecar** (Fluentd) en el mismo Pod. Comparten el disco. El Sidecar lee el fichero, lo traduce a JSON y lo envía a Elasticsearch.

::: details Ver Implementación (Pod Multi-Contenedor)
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app-con-sidecar
spec:
  containers:
  # 1. LA MOTO (Tu App Antigua)
  - name: app-legacy
    image: mi-app-v1
    volumeMounts:
    - name: logs-compartidos # <--- Comparten disco
      mountPath: /var/log

  # 2. EL SIDECAR (El Agente secreto)
  - name: log-collector
    image: fluentd
    volumeMounts:
    - name: logs-compartidos # <--- Lee lo que escribe el otro
      mountPath: /var/log
    # Fluentd está configurado para leer /var/log/*.log y enviarlo fuera
```
**Ventaja:** Hemos modernizado una app antigua sin recompilarla.
:::

::::

## 3. Ambassador (El Diplomático)

**Propósito:** Un Sidecar experto en hablar con el exterior.
Tu aplicación no sabe reintentar conexiones ni gestionar seguridad (TLS). El Ambassador lo hace por ella.

> [!TIP] Analogía: El Traductor
> El Presidente (Tu App) quiere hablar con un líder extranjero (API externa).
> No habla el idioma. Habla con su Embajador (Ambassador).
> El Embajador traduce, gestiona el protocolo, sonríe y entrega el mensaje.

```mermaid
graph LR
    subgraph Pod
        App["Tu Aplicación"]
        Ambassador["Ambassador Proxy"]
    end
    
    DB[("Base de Datos Segura")]
    
    App -->|"1. Conecta Local (Plano)"| Ambassador
    Ambassador -->|"2. Conecta Remoto (TLS/Auth)"| DB
    
    style Ambassador fill:#f96,stroke:#333
```

### 🛠️ Estrategias de Implementación

:::: tabs

== ⚙️ ASIR (K8s - Proxy Salida)

**Contexto:**
Tu desarrollador ha escrito código que conecta a `localhost:5432`.
Pero la base de datos real está en Amazon RDS, con SSL, contraseñas rotativas y una IP secreta.
En lugar de complicar el código, pones un Ambassador (Proxy) en el mismo Pod que escucha en `localhost` y túneliza el tráfico seguro hacia AWS.

> [!NOTE] ¿Por qué localhost?
> En un **Pod** de Kubernetes, todos los contenedores comparten el mismo **Network Namespace**. Esto significa que comparten la IP y los puertos (localhost). Por eso tu App puede "ver" al Proxy en `127.0.0.1`.

::: details Ver Implementación (Cloud SQL Proxy)
```yaml
# Tu App (Cree que la BD está en local)
containers:
- name: mi-app
  env:
  - name: DB_HOST
    value: "127.0.0.1" # <--- Conecta al Sidecar

# El Ambassador (Google Cloud SQL Proxy)
- name: cloud-sql-proxy
  image: gcr.io/cloudsql-docker/gce-proxy:1.11
  command: ["/cloud_sql_proxy", "-instances=mi-proyecto:region:mi-db=tcp:5432"]
  # Este contenedor escucha en localhost:5432 y cifra el tráfico hacia Google
```
**Ventaja:** Si cambias de proveedor de base de datos, solo reconfiguras el Ambassador. El código de la App no cambia.
:::

::::

## 📋 4. Form Requests (El Portero de Discoteca)

**Propósito:** Validar que los datos son correctos ANTES de que entren al Lógica de Negocio.

### 🛠️ Estrategias de Implementación

:::: tabs

== 🌐 DAW (Backend - Laravel)

**Contexto:**
Validar `if (isset($_POST['email']))` en el controlador ensucia el código.
Laravel extrae esta lógica a clases **FormRequest**. Si la validación falla, Laravel redirige automáticamente atrás con los errores. El Controlador solo se ejecuta si todo está perfecto.

::: details Ver Implementación (StoreUserRequest)
```php
class StoreUserRequest extends FormRequest {
    public function authorize() {
        return true; // ¿El usuario tiene permisos para hacer esto?
    }

    public function rules() {
        // Reglas declarativas
        return [
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8|confirmed',
            'age' => 'integer|min:18'
        ];
    }
}

// CONTROLADOR
// Fíjate que inyectamos el Request personalizado
public function store(StoreUserRequest $request) {
    // Si entramos aquí, es que todo es válido.
    // No hace falta niciún 'if'.
    User::create($request->validated());
}
```
:::

== 📱 DAM (Móvil - Validation Decorator)

**Contexto:**
En móvil, validamos antes de enviar al servidor para ahorrar datos y dar feedback rápido.
Podemos usar una clase validadora dedicada.

::: details Ver Implementación (Validator)
```kotlin
class LoginValidator {
    fun validate(email: String, pass: String): ValidationResult {
        if (!email.contains("@")) return ValidationResult.Error("Email inválido")
        if (pass.length < 6) return ValidationResult.Error("Contraseña corta")
        return ValidationResult.Success
    }
}

// En el ViewModel
fun onLoginClick() {
    val result = validator.validate(email.value, pass.value)
    when(result) {
        is Error -> _errorState.value = result.msg
        is Success -> api.login(...)
    }
}
```
:::

::::
