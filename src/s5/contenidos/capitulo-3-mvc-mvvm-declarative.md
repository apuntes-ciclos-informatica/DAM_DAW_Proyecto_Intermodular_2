# Organización: De MVC a la Configuración Declarativa

Una vez sabemos crear objetos, el lío viene al **organizarlos**.
Si mezclas el código que pinta la pantalla, el que calcula los impuestos y el que guarda en base de datos en el mismo archivo, acabas con "Código Espagueti".

La regla de oro es: **Cada cosa en su sitio**.
1.  **Vista (View):** Lo que se ve (botones, colores). No piensa, solo pinta.
2.  **Lógica:** Las reglas del juego.
3.  **Datos (Model):** La información pura.

## 🏛️ 1. MVC (El Clásico: Modelo-Vista-Controlador)

**Propósito:** Separar la interfaz de la lógica. Es el estándar en Backend (Spring, Laravel).

> [!TIP] Analogía: El Restaurante
> *   **Vista (El Cliente):** Mira la carta y pide.
> *   **Controlador (El Camarero):** Toma nota, se la pasa a cocina, y te trae el plato. No cocina, solo coordina.
> *   **Modelo (La Cocina):** Tienen los ingredientes y las recetas (datos y reglas). Cocinan el plato.

```mermaid
graph LR
    User[Usuario] -->|Pide| Controller[Controlador]
    Controller -->|Pide Datos| Model[Modelo]
    Model -->|Datos| Controller
    Controller -->|Datos| View[Vista]
    View -->|HTML| User
```

### 🛠️ Estrategias de Implementación

:::: tabs

== 🌐 DAW (Backend - Laravel)

**Contexto:**
En el desarrollo web backend, el patrón MVC es la arquitectura por defecto de casi todos los frameworks modernos (Laravel, Symfony, Django, Rails). Funciona así:
1.  **Router:** Recibe la URL y elige el Controlador.
2.  **Controlador:** Recibe la petición, pide datos al Modelo.
3.  **Modelo:** Habla con la Base de Datos (SQL).
4.  **Vista:** Una plantilla (Blade) que recibe los datos y genera el HTML.

::: details Ver Implementación (Laravel Controller)
```php
<?php
namespace App\Http\Controllers;

use App\Models\User; // El Modelo

class UserController extends Controller {
    // El Controlador recibe la petición
    public function show($id) {
        // 1. Habla con el MODELO
        $user = User::find($id);
        
        // 2. Carga la VISTA y le pasa los datos
        // No devuelve HTML directamente, devuelve una "Vista" que se renderizará
        return view('user.profile', ['user' => $user]);
    }
}
?>

<!-- resources/views/user/profile.blade.php (LA VISTA) -->
<div class="profile">
    <h1>Perfil de {{ $user->name }}</h1>
    <p>Email: {{ $user->email }}</p>
</div>
```
:::

== ⚙️ ASIR (K8s - Control Loop)

**Contexto:**
Kubernetes lleva el concepto MVC a la infraestructura, llamándolo **"Declarative Control Loop"**.
*   **Modelo:** Es tu fichero YAML (`Deployment`). Representa el "Estado Deseado".
*   **Controlador:** Es un bucle infinito dentro de Kubernetes (`Controller Manager`).
*   **Vista:** Es el "Estado Actual" del clúster (los Pods reales corriendo).

El trabajo del Controlador es mirar el Modelo, mirar la Vista (Realidad), y hacer cambios para que **coincidan**.

::: details Ver Implementación (YAML Declarativo)
```yaml
# EL MODELO (Tu deseo)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  replicas: 3 # <--- Quiero 3 copias (Estado Deseado)
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
      - name: nginx
        image: nginx:1.14.2
```

**Comportamiento del Controlador:**
1.  Lee "Quiero 3 réplicas".
2.  Cuenta procesos actuales: "Hay 0 réplicas".
3.  Acción: Crea 3 Pods.
4.  (5 min después) Un Pod se rompe.
5.  Cuenta procesos: "Hay 2 réplicas".
6.  Acción: Crea 1 Pod nuevo para volver a 3.
:::

== 📱 DAM (Legacy Android)

**Contexto:**
Antiguamente (antes de 2017), Android usaba una mezcla extraña de MVC donde la `Activity` actuaba como Controlador y Vista a la vez. Esto llevaba a clases gigantes de 2000 líneas ("God Classes"). Aunque ya no se recomienda, es vital entenderlo para mantener código legado.

::: details Ver Implementación (Activity Antigua)
```kotlin
// En el MVC tradicional de Android, la Activity hacía TODO.
class UserActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_user) // Carga la VISTA
        
        // Actúa como CONTROLADOR: Busca datos
        val userId = intent.getIntExtra("ID", 0)
        val user = database.getUser(userId) // MODELO
        
        // Actúa como VISTA: Pinta datos
        findViewById<TextView>(R.id.name).text = user.name
    }
}
```
**Problema:** Si quieres testear la lógica sin cargar la pantalla, no puedes. Por eso nos movimos a MVVM.
:::

::::

## 🔁 2. MVVM (El Moderno: Model-View-ViewModel)

**Propósito:** Hecho para pantallas interactivas modernas (Móviles, React, Vue). La Vista se "conecta" a los datos y se actualiza sola mediante **Reactividad** (Data Binding).

> [!TIP] Analogía: El Espejo Mágico
> Tú (el ViewModel) cambias de cara. El espejo (la Vista) te refleja al instante. No tienes que decirle al espejo "Píntame la sonrisa". Simplemente sonríes y el espejo se actualiza.

```mermaid
graph LR
    View[Vista] <-->|Binding / Observa| VM[ViewModel]
    VM -->|Pide Datos| Model[Modelo]
    Model -->|Retorna Datos| VM
    Note["La Vista NO conoce al Modelo.<br>Solo conoce al ViewModel."] -.-> View
```

### 🛠️ Estrategias de Implementación

:::: tabs

== 📱 DAM (Móvil - Kotlin)

**Contexto:**
Es el estándar actual de Google (Jetpack).
*   **ViewModel:** Guarda los datos y sobrevive si giras la pantalla. Expone datos observables (`LiveData` o `StateFlow`).
*   **Vista (Activity/Fragment):** Se "suscribe" al ViewModel. Es tonta. Solo reacciona a cambios.

::: details Ver Implementación (ViewModel + LiveData)
```kotlin
// 1. VIEWMODEL (Lógica y Estado)
class ContadorViewModel : ViewModel() {
    // MutableLiveData es una caja observable que guarda un número
    val numero = MutableLiveData(0)

    fun incrementar() {
        numero.value = (numero.value ?: 0) + 1
        // ¡Magia! Al cambiar el valor, avisa a la vista automáticamente.
    }
}

// 2. VISTA (Activity)
class ContadorActivity : AppCompatActivity() {
    // Nota: 'by viewModels()' requiere la dependencia 'androidx.activity:activity-ktx'
    private val viewModel: ContadorViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_contador)
        
        val texto = findViewById<TextView>(R.id.textoNumero)
        val boton = findViewById<Button>(R.id.botonSumar)

        // SUSCRIPCIÓN (Binding)
        // "Cada vez que 'numero' cambie, ejecuta esto:"
        viewModel.numero.observe(this) { nuevoValor ->
            texto.text = "Valor: $nuevoValor"
        }

        boton.setOnClickListener {
            viewModel.incrementar() // La vista solo pide acciones
        }
    }
}
```
:::

== 🌐 DAW (Frontend - React)

**Contexto:**
React (y Vue, Svelte) popularizaron el MVVM en la web (aunque ellos lo llaman "One-Way Data Flow"). El concepto es idéntico: El **Estado (State)** es la verdad única. La **UI** es una función del Estado.
`UI = f(State)`

> [!NOTE] Terminología
> Aunque en React no se suele usar la palabra "ViewModel", el **Estado del Componente** (`useState`) cumple exactamente la misma función: guardar los datos que la vista necesita pintar.

::: details Ver Implementación (React Hooks)
```javascript
import { useState } from 'react';

function BuscadorUsuario() {
    // ESTADO (ViewModel implícito)
    const [query, setQuery] = useState(""); // Dato observable
    const [resultado, setResultado] = useState(null);

    // LÓGICA
    const buscar = () => {
        // Simulamos llamada a API
        setResultado(`Usuario encontrado: ${query}`);
    }

    // VISTA (JSX)
    // El 'input' está atado al estado 'query'.
    // Si 'query' cambia, el input cambia. Si escribes, 'query' cambia.
    return (
        <div>
            <input 
                value={query} 
                onChange={e => setQuery(e.target.value)} 
                placeholder="Escribe nombre..."
            />
            <button onClick={buscar}>Buscar</button>
            
            {/* Renderizado Condicional Reactivo */}
            {resultado && <p>{resultado}</p>}
        </div>
    );
}
```
:::

::::

## 🚦 3. Router (El Director de Tráfico)

**Propósito:** Decidir a dónde va cada petición. Es la puerta de entrada de tu aplicación.

> [!TIP] Analogía: Recepción del Hotel
> Llegas al hotel. "Hola, busco el Spa". Recepción te dice: "Planta 2".
> "Hola, busco el Restaurante". Recepción te dice: "Planta 3".
> Sin recepción (Router), tendrías que ir abriendo puertas al azar.

### 🛠️ Estrategias de Implementación

:::: tabs

== 🌐 DAW (Backend - Laravel Routes)

**Contexto:**
En Backend, el Router mapea una URL (`/api/users`) y un Verbo HTTP (`GET`) a una función específica de un controlador. Es el mapa de carreteras de tu API.

::: details Ver Implementación (routes/api.php)
```php
<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;

// Agrupamos rutas para ordenar
Route::prefix('v1')->group(function () {
    
    // GET /api/v1/users -> Ejecuta index()
    Route::get('/users', [UserController::class, 'index']);
    
    // POST /api/v1/users -> Ejecuta store()
    Route::post('/users', [UserController::class, 'store']);
    
    // Parámetros dinámicos: /users/42
    Route::get('/users/{id}', [UserController::class, 'show'])
        ->where('id', '[0-9]+'); // Validación Regex en router
});
?>
```
:::

== 📱 DAM (Móvil - Navigation Component)

**Contexto:**
En Android moderno, tenemos un **Grafo de Navegación** (un archivo XML o clase Kotlin) que define todas las pantallas y las flechas que las conectan. El Router (`NavController`) sabe cómo viajar de A a B, gestionando la pila (Back Stack) para que el botón "Atrás" funcione.

::: details Ver Implementación (Kotlin DSL)
```kotlin
// Definición del Grafo de Navegación
NavHost(navController = navController, startDestination = "home") {
    
    // Pantalla Home
    composable("home") { 
        HomeScreen(
            onNavigateToProfile = { userId ->
                // Acción de navegación
                navController.navigate("profile/$userId")
            }
        ) 
    }
    
    // Pantalla Profile con argumento
    composable(
        route = "profile/{userId}",
        arguments = listOf(navArgument("userId") { type = NavType.StringType })
    ) { backStackEntry ->
        val userId = backStackEntry.arguments?.getString("userId")
        ProfileScreen(userId)
    }
}
```
:::

== ⚙️ ASIR (Infraestructura - Ingress)

**Contexto:**
En un clúster de Kubernetes, puedes tener 50 aplicaciones web distintas. ¿Cómo sabe el clúster que `tienda.com` va a la App A y `admin.tienda.com` va a la App B?
El **Ingress Controller** (normalmente Nginx o Traefik) actúa como Router HTTP de entrada.

::: details Ver Implementación (Ingress YAML)
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: entrada-principal
spec:
  rules:
  # Regla para el dominio tienda.com
  - host: tienda.com
    http:
      paths:
      # Ruta /api/pagos -> Servicio de Pagos
      - path: /api/pagos
        pathType: Prefix
        backend:
          service:
            name: servicio-pagos
            port: 
              number: 8080
              
      # Ruta / (todo lo demás) -> Frontend Web
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web-frontend
            port: 
              number: 80
```
:::

::::
