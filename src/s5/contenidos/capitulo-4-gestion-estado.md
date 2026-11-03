# Gestión de Estado: Flux y Context API

¿Qué es el "Estado"? Es la **foto** de los datos de tu sistema en un instante preciso:
*   En una App: "¿Está el usuario logueado?", "¿Qué items hay en el carrito?".
*   En Infraestructura: "¿Qué versión de Docker corre?", "¿Cuántos servidores están activos?".

El problema número 1 en sistemas complejos es la **Desincronización del Estado**:
*   La pantalla dice que tienes 3 items, pero la base de datos dice que tienes 2.
*   Git dice que en producción está la `v1.2`, pero el servidor sigue corriendo la `v1.1`.

Para resolver esto, usamos el **Flujo de Datos Unidireccional** (El río solo va en una dirección).

## 1. Flux / Redux (Gestión de Estado Global)

**Propósito:** Tener una **Caja Fuerte** (Store) donde guardamos TODA la verdad de la aplicación. Nadie toca la caja fuerte directamente.

**El Problema:**
Antes, la Vista cambiaba el Modelo, y el Modelo cambiaba la Vista. Era un lío de cables cruzados (Espagueti).

**La Solución (Redux/Flux):**
1.  **Store (La Caja Fuerte):** JSON gigante con todos los datos. Es de solo lectura.
2.  **Vista (El Espejo):** Solo refleja lo que hay en el Store.
3.  **Action (La Petición):** El usuario pide: "Quiero borrar esto".
4.  **Reducer (El Guardia):** Recibe la petición, calcula el nuevo estado y actualiza el Store.

```mermaid
flowchart LR
    View[Vista] -->|Pide Acción| Action[Acción]
    Action -->|Procesa| Reducer[Reducer]
    Reducer -->|Genera nuevo| Store[Store/Estado]
    Store -->|Actualiza| View
```

### Estrategias de Implementación

:::: tabs

== DAM (Móvil - Kotlin)

**Contexto:**
En Android moderno (Compose), usamos **StateFlow** para implementar este patrón.
`StateFlow` es una caja que siempre tiene un valor. La Vista se "sienta a mirar" la caja. Si cambiamos lo que hay dentro, la Vista se actualiza sola.

::: details Ver Implementación (StateFlow)
```kotlin
// 1. EL ESTADO (Inmutable, solo lectura)
data class CarritoState(val items: List<String> = emptyList())

// 2. EL VIEWMODEL (El Guardia del Store)
class CarritoViewModel : ViewModel() {
    // Caja fuerte privada (Mutable)
    private val _state = MutableStateFlow(CarritoState())
    
    // Ventanilla pública (Solo lectura)
    val state: StateFlow<CarritoState> = _state

    fun agregarItem(item: String) {
        // Reducer: Estado Nuevo = Estado Viejo + Item
        // Nunca modificamos la lista vieja, creamos una nueva.
        _state.value = _state.value.copy(
            items = _state.value.items + item
        )
    }
}

// 3. LA VISTA (Compose)
@Composable
fun PantallaCarrito(vm: CarritoViewModel) {
    // La vista se suscribe.
    val estado by vm.state.collectAsState()
    
    // UI Reactiva: Se redibuja automáticamente si 'estado' cambia
    Column {
        Text("Tienes ${estado.items.size} productos")
        Button(onClick = { vm.agregarItem("Manzana") }) {
            Text("Añadir")
        }
    }
}
```
:::

== DAM (Python)

**Contexto:**
En Python, no hay una biblioteca nativa como Redux, pero podemos simularlo con clases simples.

::: details Ver Implementación
```python
from typing import Dict, Any, Callable, List

# 1. Acciones: Simples diccionarios con 'type' y datos opcionales.
# Representan "qué pasó" en la app.
def crear_accion_incrementar(valor: int = 1) -> Dict[str, Any]:
    return {'type': 'INCREMENTAR', 'valor': valor}

def crear_accion_decrementar(valor: int = 1) -> Dict[str, Any]:
    return {'type': 'DECREMENTAR', 'valor': valor}

# 2. Reducer: Función pura que toma estado actual + acción y devuelve NUEVO estado.
# No modifica el estado original (inmutable).
def reducer(estado_actual: Dict[str, Any], accion: Dict[str, Any]) -> Dict[str, Any]:
    if accion['type'] == 'INCREMENTAR':
        return {'contador': estado_actual['contador'] + accion['valor']}
    elif accion['type'] == 'DECREMENTAR':
        nuevo_valor = estado_actual['contador'] - accion['valor']
        return {'contador': max(0, nuevo_valor)}  # Evita negativos
    else:
        return estado_actual  # Acción desconocida: no cambia nada

# 3. Store: Mantiene el estado, despacha acciones y notifica suscriptores.
# Simula el "store" central de Redux.
class Store:
    def __init__(self, reducer: Callable, estado_inicial: Dict[str, Any]):
        self._reducer = reducer
        self._estado = estado_inicial
        self._suscriptores: List[Callable] = []  # Funciones que se llaman al cambiar estado

    def get_estado(self) -> Dict[str, Any]:
        return self._estado  # Devuelve copia inmutable (puedes usar copy.deepcopy si es complejo)

    def dispatch(self, accion: Dict[str, Any]):
        # Calcula nuevo estado con reducer
        nuevo_estado = self._reducer(self._estado, accion)
        # Actualiza si cambió
        if nuevo_estado != self._estado:
            self._estado = nuevo_estado
            # Notifica a todos los suscriptores (vistas)
            for suscriptor in self._suscriptores:
                suscriptor()

    def suscribir(self, callback: Callable):
        self._suscriptores.append(callback)

# Vista simulada con una función que se actualiza al cambiar el estado.
def vista(store: Store):
    print(f"Estado actual: {store.get_estado()['contador']}")

# SIMULACIÓN DE USO
if __name__ == "__main__":
    # Estado inicial
    estado_inicial = {'contador': 0}
    
    # Crear store con reducer y estado inicial
    store = Store(reducer, estado_inicial)
    
    # Suscribir la vista al store (se llama automáticamente al cambiar)
    store.suscribir(lambda: vista(store))
    
    print("--- Inicio ---")
    vista(store)  # Inicial: 0
    
    # Dispatch acciones
    store.dispatch(crear_accion_incrementar(3))  # +3 → 3
    store.dispatch(crear_accion_decrementar(1))  # -1 → 2
    store.dispatch(crear_accion_incrementar(5))  # +5 → 7
    
    print("--- Fin ---")
```
:::


== DAW (Frontend - Zustand)

**Contexto:**
Redux fue el rey, pero es muy verboso. Hoy día usamos **Zustand** en React: es Flux simplificado al máximo.
Creas un `hook` global (`useStore`). Ese hook te da acceso a los datos y a las funciones para cambiarlos.

::: details Ver Implementación (Zustand)
```javascript
import { create } from 'zustand'

// EL STORE (Caja Fuerte Global)
const useStore = create((set) => ({
  // Datos
  items: [],
  
  // Acciones que modifican el estado
  addItem: (item) => set((state) => ({ 
      items: [...state.items, item] // Creamos array nuevo (Inmutabilidad)
  })),
  
  clearCart: () => set({ items: [] }),
}))

// LA VISTA (React Component)
function Carrito() {
  // Me conecto a la caja fuerte
  const { items, addItem } = useStore()

  return (
    <div>
      <h1>Hay {items.length} items</h1>
      <button onClick={() => addItem("Pera")}>Añadir Pera</button>
    </div>
  )
}
```
:::

== ASIR (Infraestructura - GitOps)

**Contexto:**
En Infraestructura, el patrón Flux se llama **GitOps**.
*   **Store:** Tu repositorio Git. Es la "Fuente de la Verdad".
*   **Vista:** Tu clúster Kubernetes.
*   **Controlador (ArgoCD):** Es el agente que asegura que el Clúster refleje lo que hay en Git.

Si alguien cambia algo en el clúster manualmente (ej. `kubectl scale`), ArgoCD detecta la diferencia y lo deshace. El estado siempre fluye desde Git hacia el Clúster, nunca al revés.

::: details Ver Concepto (ArgoCD)
```yaml
# Application de ArgoCD
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: mi-app
spec:
  source:
    repoURL: 'https://github.com/mi-usuario/mi-infraestructura.git'
    targetRevision: HEAD
    path: k8s/produccion
  destination:
    server: 'https://kubernetes.default.svc'
    namespace: default
  
  # AUTO-SYNC: El Reducer automático
  syncPolicy:
    automated:
      prune: true    # Borra lo que no esté en Git
      selfHeal: true # Si alguien toca el clúster, lo repara
```
:::

::::

## 2. Context API (El Megáfono)

**Propósito:** Compartir datos entre componentes sin tener que pasarlos mano a mano por 20 componentes intermedios ("Prop Drilling").

> [!TIP] Analogía: La Megafonía
> Sin Context: Tienes que pasar un mensaje secreto de la persona A, a la B, a la C, a la D...
> Con Context: Usas el **Megáfono**. Lo dices una vez y todos (A, B, C, D) lo escuchan a la vez.

```mermaid
graph TD
    A[Abuelo] -->|Pasa prop 'User'| P[Padre]
    P -->|Pasa prop 'User'| H[Hijo]
    H -->|Pasa prop 'User'| N[Nieto -> Lo usa]
    style P stroke-dasharray: 5 5
    style H stroke-dasharray: 5 5
    Note["No usa 'User', solo lo pasa"] -.-> P
```

### Estrategias de Implementación

:::: tabs

== DAW (Frontend - React Context)

**Contexto:**
Ideal para datos "globales" como: Tema (Oscuro/Claro), Usuario Logueado, Idioma.
1.  **Provider:** El componente padre que tiene el dato.
2.  **Consumer (useContext):** Cualquier hijo, nieto o bisnieto que quiera leer el dato.

> [!CAUTION] Riesgo de Rendimiento
> Context no está optimizado para datos que cambian muy rápido (ej: pulsaciones de teclado, animaciones). Cada cambio provoca que TODOS los consumidores se re-rendericen. Para alta frecuencia, usa **Zustand** o **Redux**.

::: details Ver Implementación (React Context)
```javascript
import { createContext, useContext } from 'react';

// 1. Crear el contexto (El canal de radio)
const UserContext = createContext();

// 2. Envolver la app (La antena emisora)
function App() {
  return (
    <UserContext.Provider value={{ user: "Juan", role: "Admin" }}>
       <BarraNavegacion />
       <MainContent />
    </UserContext.Provider>
  );
}

// 3. Usarlo donde quieras (La radio receptora)
function PerfilUsuario() {
  // ¡Acceso directo! No necesito que nadie me pase props.
  const { user } = useContext(UserContext); 
  return <div>Hola {user}</div>;
}
```
:::

== DAM (Móvil - Shared ViewModel)

**Contexto:**
En Android, una Actividad puede contener múltiples Fragmentos. A veces quieres que todos los fragmentos compartan datos.
En lugar de pasar datos de Fragmento A -> Activity -> Fragmento B, usamos un **ViewModel compartido** al nivel de la Activity.

::: details Ver Implementación (ActivityViewModels)
```kotlin
// Fragmento A (Login)
class LoginFragment : Fragment() {
    // Obtengo el ViewModel asociado a la ACTIVIDAD padre, no a mí.
    private val sharedVM: UserViewModel by activityViewModels()

    fun login() {
        sharedVM.setUser("Juan") // Escribo en el megáfono
    }
}

// Fragmento B (Perfil)
class ProfileFragment : Fragment() {
    // Obtengo LA MISMA instancia del ViewModel
    private val sharedVM: UserViewModel by activityViewModels()

    override fun onViewCreated(...) {
        // Leo lo que escribió el Fragmento A
        println("Usuario actual: ${sharedVM.user.value}")
    }
}
```
:::

== ASIR (Infraestructura - ConfigMaps)

**Contexto:**
Kubernetes tiene un sistema nativo de Contexto llamado **ConfigMaps** (para configuración) y **Secrets** (para contraseñas).
Tú defines la configuración en un objeto global, y luego "inyectas" esa configuración en todos los Pods que la necesiten.

::: details Ver Implementación (ConfigMap)
```yaml
# 1. El Contexto Global (ConfigMap)
apiVersion: v1
kind: ConfigMap
metadata:
  name: configuracion-global
data:
  COLOR_FONDO: "azul"
  MODO_LOG: "verbose"

---
# 2. El Consumidor (Pod)
apiVersion: v1
kind: Pod
metadata:
  name: mi-app
spec:
  containers:
    - name: app
      image: mi-imagen
      envFrom:
        # Inyecta TODAS las variables del ConfigMap como variables de entorno
        - configMapRef:
            name: configuracion-global
```
:::

::::
