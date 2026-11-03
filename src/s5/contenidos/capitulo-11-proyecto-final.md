# Módulo 6. Proyecto Final: Arquitectura "TaskFlow"

Hemos visto 10 capítulos de teoría y ejemplos aislados. Ahora vamos a **juntar todas las piezas**.
Vamos a diseñar **"TaskFlow"**, un sistema de gestión de tareas colaborativo (tipo Trello/Jira), aplicando **todos** los patrones estudiados en un contexto real.

> [!TIP] Objetivo
> Entender cómo conviven múltiples patrones en una misma aplicación sin estorbarse.
> La arquitectura no es usar *un* patrón, es saber **orquestarlos**.

## La Arquitectura Global

TaskFlow se compone de:
1.  **App Móvil (DAM):** Modo Offline-first, sincronización en segundo plano.
2.  **API Backend (DAW):** Núcleo de negocio, gestión de usuarios, pagos y datos.
3.  **Infraestructura (ASIR):** Clúster Kubernetes resiliente, escalable y observable.

## Implementación por Perfil

:::: tabs

== 📱 DAM (Móvil - Arquitectura Reactiva)

**Reto:** Crear una App que sea "indestructible" ante la falta de red.
En movilidad, no podemos asumir que internet siempre funciona. El usuario puede entrar al túnel del metro o tener cobertura 5G intermitente.

**Filosofía Offline-First:**
La App no "consume" una API. La App trabaja sobre una base de datos local (Singleton).
Un proceso en segundo plano se encarga de que esa BDD local coincida con la nube (Sincronización).

### Diagrama de Componentes

```mermaid
graph TD
    UI["Vista (Activity/Compose)"] -->|Observa| VM[ViewModel]
    
    subgraph Presentation ["Capa Presentación"]
        VM -->|Manda Eventos| State["StateFlow (Flux)"]
    end
    
    VM -->|Usa| UC[Use Case]
    
    subgraph Domain ["Capa Dominio"]
        UC -->|Define| RepoInterface[Repository Interface]
    end
    
    subgraph Data ["Capa Datos (Repository Pattern)"]
        RepoImpl["Repository Impl (Facade)"] -.->|Implementa| RepoInterface
        RepoImpl -->|Lee/Escribe| Room["Local DB (Singleton)"]
        RepoImpl -->|Lee/Escribe| Retrofit["API Proxy"]
    end

    Retrofit -.->|Interceptor| Auth[Auth Interceptor]
```

### Patrones Aplicados

1.  **MVVM (La Base):**
    *   Separamos la UI de la Lógica. La UI es "tonta", solo pinta.
    *   El ViewModel mantiene el estado incluso si giras la pantalla (destrucción de Activity).

2.  **Repository Patrón (El Facade de Datos):**
    *   Es la pieza clave del Offline-First.
    *   La UI pregunta: "¿Dame tareas?".
    *   El Repository responde inmediatamente con lo que hay en disco (Caché).
    *   Luego, silenciosamente, llama a la API. Si hay datos nuevos, actualiza el disco y avisa a la UI de nuevo.
    *   **¿Por qué es un Facade?** Porque oculta la complejidad de coordinar `Room` (SQL) y `Retrofit` (HTTP) detrás de una función simple `getTasks()`.

3.  **Singleton:**
    *   `AppDatabase`: Solo debe haber una conexión abierta a SQLite.
    *   `RetrofitClient`: Crear el cliente HTTP es costoso, lo hacemos una vez y reutilizamos.

4.  **Observer & Flux (StateFlow):**
    *   La comunicación es Reactiva. No llamamos a `ui.update()`.
    *   Emitimos un flujo de datos (`Flow`). La UI está suscrita ("observando").
    *   Garantiza que la UI siempre refleja el último estado real de los datos.

5.  **Proxy (Retrofit):**
    *   Definimos una interfaz `interface Api { @GET fun tasks() }`.
    *   No implementamos el código HTTP. Retrofit crea un Proxy dinámico que hace las llamadas por nosotros.

6.  **Interceptor (Decorador de Red):**
    *   En lugar de añadir el Token manualmente en cada petición, un Interceptor se coloca en la "tubería" de salida.
    *   Captura cada petición saliente, le grapa el Header `Authorization` y la deja pasar.

::: details Ver Código Maestro (Integración)
```kotlin
// 1. SINGLETON & FACTORY (Koin DI)
// Módulo que fabrica las dependencias únicas
val appModule = module {
    single { Room.databaseBuilder(get(), AppDatabase::class.java, "taskflow.db").build() }
    single { get<AppDatabase>().taskDao() }
    
    // HTTP Client con INTERCEPTOR
    single { 
        OkHttpClient.Builder()
            .addInterceptor { chain -> 
                val request = chain.request().newBuilder()
                    .addHeader("Authorization", "Bearer ${getToken()}")
                    .build()
                chain.proceed(request)
            }
            .build()
    }
    
    // PROXY (Retrofit)
    single { Retrofit.Builder().client(get()).build().create(TaskApi::class.java) }
    
    // REPOSITORY (Facade)
    single<TaskRepository> { TaskRepositoryImpl(get(), get()) }
    
    // VIEWMODEL (Factory automática)
    viewModel { TaskViewModel(get()) }
}

// 2. REPOSITORY (Facade + Adapter)
class TaskRepositoryImpl(
    private val local: TaskDao,    // Adaptador BD Local
    private val remote: TaskApi    // Adaptador API Remota
) : TaskRepository {
    
    // FLUX: Fuente de verdad única (Observable)
    override fun getTasks(): Flow<List<Task>> = flow {
        // Primero emitimos lo que hay en caché (Rápido)
        emit(local.getAll())
        
        try {
            // Intentamos actualizar desde la red
            val serverTasks = remote.fetchTasks()
            local.insertAll(serverTasks) // Guardamos (Single Source of Truth)
            emit(serverTasks)
        } catch (e: Exception) {
            // CIRCUIT BREAKER simplificado: Si falla, nos quedamos con la caché
            // No crasheamos la app.
        }
    }
}

// 3. UI (MVVM + Observer)
@Composable
fun TaskScreen(vm: TaskViewModel = koinViewModel()) {
    // La vista OBSERVA el estado. No pregunta.
    val state by vm.uiState.collectAsState()
    
    LazyColumn {
        items(state.tasks) { task ->
            TaskRow(task)
        }
    }
}
```
:::

== 🌐 DAW (Backend - API Modular)

**Reto:** Gestionar miles de peticiones concurrentes manteniendo el código limpio y desacoplado.
El Backend es el árbitro. Debe validar todo, cobrar (Pagos), notificar (Emails) y guardar datos, pero si ponemos todo ese código en el Controlador, crearemos un "Monstruo de Espagueti".

**Estrategia:** Dividir para vencer usando capas y eventos.

### 🏛️ Diagrama de Componentes

```mermaid
graph LR
    Client[Cliente] -->|HTTP| Router[Router]
    
    subgraph LayerHTTP ["Capa HTTP"]
        Router -->|Middleware| RateLimit[Rate Limiter]
        RateLimit -->|Middleware| Auth[Auth Guard]
        Auth -->|Valida| FormRequest[Form Request]
        FormRequest --> Controller
    end
    
    subgraph LayerBiz ["Capa Negocio"]
        Controller -->|Usa| Service[Task Service]
        Service -->|Publica| Event[Event Bus]
        Service -->|Usa| Payment[Payment Strategy]
    end
    
    subgraph LayerInfra ["Capa Infra"]
        Payment -->|Adapter| Stripe[Stripe Adapter]
        Event -->|Async| Queue[RabbitMQ]
        Service -->|ORM| Eloquent[Eloquent Builder]
    end
```

### 🧩 Patrones Aplicados

1.  **MVC (Separación de Responsabilidades):**
    *   **Model:** Datos (Eloquent).
    *   **View:** (En API es JSON).
    *   **Controller:** El director de orquesta. Solo coordina, no tiene lógica de negocio.

2.  **Decorator (Middleware):**
    *   Funciona como las capas de una cebolla.
    *   Antes de que la petición llegue al núcleo (Controlador), pasa por filtros: `RateLimit` (¿Vas muy rápido?), `Auth` (¿Quién eres?).
    *   Si un filtro falla, la petición rebota. El Controller ni se entera.

3.  **Form Request (Validación como Objeto):**
    *   Evitamos llenar el Controller de `if (empty($email))`.
    *   Creamos una clase dedicada `StoreTaskRequest` que contiene las reglas.
    *   Si los datos son inválidos, Laravel responde `422 Unprocessable Entity` automáticamente.

4.  **Strategy (Polimorfismo en Pagos):**
    *   Tenemos una interfaz `PaymentGateway`.
    *   Podemos tener `StripePayment` y `PayPalPayment`.
    *   El código de negocio solo llama a `pay()`. Podemos cambiar de proveedor sin romper el código.

5.  **Observer/PubSub (Desacoplamiento Total):**
    *   Cuando se crea una tarea, el servicio grita: "¡Tarea Creada!".
    *   No sabe quién escucha. Podría ser el módulo de Emails, el de Estadísticas o el de Logs.
    *   Permite añadir nuevas funcionalidades (ej: Enviar SMS) sin tocar el código de "Crear Tarea".

6.  **Adapter:**
    *   Nuestra aplicación no debe depender de librerías externas directamente.
    *   Creamos nuestros propios contratos (Interfaces) y "adaptamos" las librerías de terceros (AWS S3, Mailgun) a nuestro sistema.

::: details Ver Código Maestro (Integración)
```php
<?php
// 1. ROUTER + MIDDLEWARE (Chain of Responsibility)
Route::middleware(['auth:api', 'throttle:60,1'])->group(function () {
    Route::post('/tasks', [TaskController::class, 'store']);
});

// 2. CONTROLLER + FORM REQUEST (Validation Decorator)
class TaskController extends Controller {
    // Inyección de Dependencias (IoC)
    public function __construct(
        private CreateTaskService $service
    ) {}

    public function store(StoreTaskRequest $request) {
        // Si llegamos aquí, los datos son válidos (FormRequest actuó de portero)
        
        $task = $this->service->execute(
            $request->user(), 
            $request->validated()
        );

        return new TaskResource($task); // Factory/Adapter de respuesta JSON
    }
}

// 3. SERVICE (Business Logic + Strategy + Events)
class CreateTaskService {
    public function __construct(
        private PaymentGateway $payment, // STRATEGY (Interface)
        private TaskRepository $repo
    ) {}

    public function execute(User $user, array $data) {
        // BUILDER (Eloquent)
        $task = $this->repo->create($data); // DB Transaction

        // STRATEGY: Cobrar si es premium
        if ($data['is_premium']) {
            // No sabemos si es Stripe o PayPal. Polimorfismo.
            $this->payment->charge($user, 5.00);
        }

        // OBSERVER / EVENTOS ASÍNCRONOS
        // Dispara y olvida. No bloquea la respuesta HTTP.
        TaskCreated::dispatch($task); 

        return $task;
    }
}

// 4. LISTENER ASÍNCRONO (Worker)
class SendEmailNotification {
    public function handle(TaskCreated $event) {
        // Esto corre en un proceso secundario (Worker)
        Mail::to($event->task->user)->send(new NewTaskMail($event->task));
    }
}
?>
```
:::

== ⚙️ ASIR (Infra - GitOps & Mesh)

**Reto:** Infraestructura Inmutable. Que los servidores sean "Ganado" y no "Mascotas".
Si un servidor falla, no lo arreglamos; lo matamos y creamos uno nuevo automáticamente.
Toda la configuración debe estar versionada en Git.

### 🏛️ Diagrama de Componentes

```mermaid
graph TD
    Git[Git Repo] -->|Flux Sync| Cluster[K8s Cluster]
    
    subgraph ClusterK8s ["Cluster Kubernetes"]
        Ingress["Ingress Controller (Facade)"] -->|Enruta| Service["Service (Discovery)"]
        
        subgraph PodApp ["Pod TaskFlow"]
            App[Container PHP/Java]
            Sidecar[Sidecar Logging]
            Envoy["Sidecar Proxy (Mesh)"]
        end
        
        Service --> Envoy
        Envoy -->|Circuit Breaker| App
        
        HPA["HPA (Observer)"] -.->|Escala| Pod
        Config["ConfigMap (Singleton)"] -.->|Inyecta| App
    end
```

### 🧩 Patrones Aplicados

1.  **GitOps (Observer de Infraestructura):**
    *   Git es la "Fuente de la Verdad".
    *   Un agente (Flux/ArgoCD) observa el repo. Si haces un commit, el clúster se actualiza solo.
    *   Elimina el "Configuration Drift" (diferencias entre entornos).

2.  **Facade (Ingress Controller):**
    *   Desde fuera, solo existe `api.taskflow.com` (Una IP).
    *   Por dentro, hay cientos de Pods, Servicios y Contenedores.
    *   El Ingress actúa como recepcionista y enrutador inteligente.

3.  **Sidecar (El Compañero):**
    *   Tenemos el contenedor principal (Tu código).
    *   Le pegamos un contenedor secundario (Sidecar) que hace el trabajo sucio: rotar logs, gestionar certificados SSL o interceptar tráfico.
    *   Permite añadir funcionalidad sin tocar el código de la App.

4.  **Circuit Breaker (Resiliencia de Red):**
    *   En un sistema distribuido, la red falla.
    *   Istio (Service Mesh) detecta si un Pod va lento o devuelve errores 500.
    *   Si pasa el umbral, lo "apaga" temporalmente para que no hunda el sistema (Fail Fast).

5.  **Singleton (ConfigMaps & Secrets):**
    *   La configuración (URLs de BD, Passwords) se define UNA vez en objetos K8s (`ConfigMap`).
    *   Todos los pods leen de esa única fuente. Si cambia, se propagan los cambios.

6.  **Factory (Helm Charts):**
    *   No escribimos 50 YAMLs a mano para DEV, STAGE y PROD.
    *   Creamos una "Plantilla" (Helm Chart).
    *   Al desplegar, le pasamos los parámetros ("Values") y la "Fábrica" genera los YAMLs finales personalizados.

::: details Ver Código Maestro (Integración)
```yaml
# 1. FACTORY PATTERN (Helm Values - PROD)
# Definimos los parámetros para "instanciar" la infraestructura
replicaCount: 3 # Queremos 3 copias (Prototype)
image: 
  repository: taskflow-api
  tag: "v2.0"

# 2. SINGLETON (Configuración Global)
config:
  DB_HOST: "aurora-cluster.aws"
  ENV: "production"

# 3. FACADE (Ingress)
ingress:
  enabled: true
  hosts:
    - host: api.taskflow.com
      paths: ["/"]

# 4. RESILIENCIA (Circuit Breaker & Limits)
resources:
  limits: # Bulkhead Pattern
    cpu: 500m
    memory: 512Mi

autoscaling: # Observer Pattern (HPA)
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 80

# 5. SIDECAR (Definición automática via Annotation)
podAnnotations:
  sidecar.istio.io/inject: "true" # Inyecta el Proxy Envoy automáticamente
```

---

```yaml
# RESULTADO: Objeto Kubernetes generado (Deployment)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: taskflow-prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app: taskflow
  template:
    spec:
      containers:
        # CONTENEDOR APP
        - name: taskflow
          image: taskflow-api:v2.0
          envFrom:
            - configMapRef:
                name: taskflow-prod-config # Inyección del Singleton
          resources:
            requests:
              cpu: 500m # Bulkhead
              
        # SIDECAR AUTOMÁTICO (Istio Proxy)
        - name: istio-proxy
          image: docker.io/istio/proxyv2:1.10.0
          # Gestiona Circuit Breaking, mTLS, Retries...
```
:::

::::

## 🎓 Conclusión

Como has visto, **los patrones no viven aislados**.
*   El **Backend (DAW)** usa *Factory* para responder JSONs que el **Móvil (DAM)** consume via *Proxy* (Retrofit).
*   El **Móvil (DAM)** usa *Observer* para pintar esos datos, mientras **Infra (ASIR)** usa *Observer* para escalar los servidores si entran muchos móviles a la vez.
*   **ASIR** protege el sistema con *Circuit Breakers* para que si el Backend falla, el Móvil pueda mostrar su *caché local* (Resiliencia Total).

Este es el verdadero poder de la Arquitectura de Software: **Crear sistemas donde el fallo de una parte no destruya el todo.**
