# Arquitectura Limpia y Hexagonal

Hasta ahora hemos visto cómo colocar ladrillos (Patrones de Diseño). Ahora vamos a ver cómo dibujar los planos del edificio completo (**Arquitectura**).

> [!TIP] Analogía: El Castillo Medieval
> Imagina un castillo medieval:
> *   **El Rey (Dominio):** Vive seguro en el centro. No sabe qué pasa afuera.
> *   **Los Muros (Puertos):** Protegen al rey y definen por dónde entra la comida.
> *   **El Pueblo (Infraestructura):** Campesinos, comerciantes, carreteras. Trabajan para servir al Rey.

La regla de oro es: **Las dependencias solo apuntan hacia adentro.**
El Rey ordena "Quiero comida". No le importa si viene de un huerto o importada de otro reino.

## 1. Clean Architecture (Capas)

Su objetivo principal es crear sistemas que sean mantenibles, escalables, independientes de tecnologías externas y fáciles de testear. Se basa en el principio de separación de preocupaciones (Separation of Concerns), donde el código se organiza en capas concéntricas, con el núcleo siendo la lógica de negocio pura, y las capas externas manejando detalles como UI, bases de datos o frameworks.

_Clean Architecture_ promueve que el código de alto nivel (reglas de negocio) no dependa de detalles de bajo nivel (como una base de datos específica o una biblioteca externa). Esto se logra mediante la regla de dependencia: las dependencias siempre apuntan hacia adentro (hacia el núcleo), nunca hacia afuera.

El objetivo es hacer el software resistente al cambio. En proyectos grandes, las tecnologías evolucionan (ej: cambiar de MySQL a PostgreSQL, o de web a móvil), pero la lógica de negocio permanece. Clean Architecture asegura que el núcleo (reglas de negocio) sea independiente, reduciendo acoplamiento y facilitando mantenimiento a largo plazo

1.  **Dominio (Entidades):** Tus reglas de negocio. "Un usuario no puede tener email vacío". Es código puro, sin librerías externas.
2.  **Casos de Uso (Orquestadores):** "Crear Usuario", "Pagar Pedido". Usan las reglas del Dominio.
3.  **Adaptadores:** Convierten datos. "Recibir JSON y convertir a Usuario".
4.  **Infraestructura (Borde):** Base de datos, Web, Frameworks. Lo "sucio" está aquí.

### Estrategias de Implementación

:::: tabs

== DAM (Python)

**Contexto**
El núcleo (Entities y Use Cases) no depende de la "DB" (adaptador). Es posible cambiar el repositorio a uno real sin tocar la lógica de negocio.

::: details Ver Implementación

```text
proyecto_banco/
├── entities.py     # Capa 1: Entities
├── use_cases.py    # Capa 2: Use Cases
├── adapters.py     # Capa 3: Interface Adapters (ej: repositorio para DB)
└── main.py         # Capa 4: Frameworks/Drivers (ej: consola como "UI")
```

```python
#entities.py
class CuentaBancaria:
    def __init__(self, saldo_inicial: float = 0.0):
        self.saldo = saldo_inicial
    
    def depositar(self, monto: float):
        if monto <= 0:
            raise ValueError("El monto debe ser positivo")
        self.saldo += monto
        return self.saldo
```

```python
#uses_cases.py
class DepositarDineroUseCase:
    def __init__(self, repositorio_cuentas):  # Depende de un adaptador (capa 3)
        self.repositorio_cuentas = repositorio_cuentas
    
    def execute(self, id_cuenta: int, monto: float):
        cuenta = self.repositorio_cuentas.obtener_por_id(id_cuenta)
        if not cuenta:
            raise ValueError("Cuenta no encontrada")
        nuevo_saldo = cuenta.depositar(monto)
        self.repositorio_cuentas.guardar(cuenta)
        return nuevo_saldo
```

```python
#adpaters.py
class RepositorioCuentasMemoria:  # Simula una DB
    def __init__(self):
        self.cuentas = {}  # {id: CuentaBancaria}
    
    def obtener_por_id(self, id_cuenta: int):
        return self.cuentas.get(id_cuenta)
    
    def guardar(self, cuenta: 'CuentaBancaria'):
        # En real: commit a DB
        self.cuentas[1] = cuenta  # Simulado con ID fijo
```
    
```python
from entities import CuentaBancaria
from use_cases import DepositarDineroUseCase
from adapters import RepositorioCuentasMemoria

# Simulación de app
repositorio = RepositorioCuentasMemoria()
repositorio.cuentas[1] = CuentaBancaria(100.0)  # Cuenta inicial

use_case = DepositarDineroUseCase(repositorio)
nuevo_saldo = use_case.execute(1, 50.0)
print(f"Nuevo saldo: {nuevo_saldo}")  # Salida: 150.0
```
:::

::::

## 2. Puertos y Adaptadores (Arquitectura Hexagonal)

Su nombre viene de la forma hexagonal en la que se suele representan visualmente (pero el número de lados no tiene porque ser 6), con un núcleo central (la lógica de negocio) rodeado de _puertos_ y _adaptadores_ que conectan con el mundo exterior. El objetivo es crear sistemas flexibles, mantenibles y testables, donde el núcleo de la aplicación sea independiente de tecnologías externas (como bases de datos, UI o APIs).

El centro del hexágono, es el núcleo (Domain/Core) y contiene las entidades, reglas de negocio y casos de uso. Es puro y no depende de nada externo.

Cada lado representa un puerto hacia dentro o fuera de la aplicación. Por ejemplo, un puerto puede ser el HTTP, y hacer peticiones a nuestra aplicación. Otro puede ser un servidor de base de datos en donde persistir los datos de nuestro dominio.

Se podría decir que a grandes rasgos lo que propone es que nuestro núcleo sea visto como una API con unos contratos bien especificados. Definiendo puertos o puntos de entrada e interfaces (adaptadores) para que otros módulos (UI, BBDD, Test) puedan implementarlas y comunicarse con la capa de negocio sin que ésta deba saber el origen de la conexión.


### Visualización Hexagonal (Topológica)

```mermaid
graph TD
    subgraph Hexagono [Aplicación / Hexágono]
        Core((Dominio))
        PortIn["<Puerto Entrada>"]
        PortOut["<Puerto Salida>"]
        
        Core <--> PortIn
        Core <--> PortOut
    end

    Web[Web Controller] -->|Usa| PortIn
    PortOut -.->|Implementado por| DB[MySQL Adapter]
    
    style Hexagono fill:#f9f,stroke:#333
```

### Estrategias de Implementación

:::: tabs

== DAM (Python)
    
::: details Ver Implementación
```python
#entities.py (core)
class Usuario:
    def __init__(self, id: int, nombre: str):
        self.id = id
        self.nombre = nombre
```

```python
#use_cases.py (core)
from domain.entities import Usuario
from domain.ports import RepositorioUsuarios

class CrearUsuarioUseCase:
    def __init__(self, repositorio: RepositorioUsuarios):
        self.repositorio = repositorio  # Dependencia inyectada (puerto)

    def execute(self, nombre: str) -> Usuario:
        usuario = Usuario(id=1, nombre=nombre)  # Lógica simple
        self.repositorio.guardar(usuario)  # Usa el puerto de salida
        return usuario
```

```python
#ports.py
from abc import ABC, abstractmethod

# Puerto de salida (para guardar en "DB")
class RepositorioUsuarios(ABC):
    @abstractmethod
    def guardar(self, usuario: 'Usuario'):
        pass

```

```python
#adapter.py
from domain.ports import RepositorioUsuarios
from domain.entities import Usuario

class RepositorioUsuariosMemoria(RepositorioUsuarios):
    def __init__(self):
        self.usuarios = {}  # Simula DB

    def guardar(self, usuario: Usuario):
        self.usuarios[usuario.id] = usuario
        print(f"Guardado en 'DB': {usuario.nombre}")

```

```python
#main.py
from application.use_cases import CrearUsuarioUseCase
from adapters.db_adapter import RepositorioUsuariosMemoria

# Inyección de dependencias: el adaptador se pasa al use case
repositorio = RepositorioUsuariosMemoria()
use_case = CrearUsuarioUseCase(repositorio)

# Ejecuta
usuario = use_case.execute("Juan Pérez")
print(f"Usuario creado: {usuario.nombre}")
```
:::


== DAM (Móvil - Kotlin)

**Contexto:**
En Android, seguir Clean Architecture es vital para que la app no sea un caos de Activities.
Separamos en 3 módulos o paquetes:
1.  **Domain:** `data classes` y `Interfaces` (Repository). Puro Kotlin.
2.  **Data:** Implementación de Repositorios (Room, Retrofit). Depende de Android.
3.  **Presentation (UI):** ViewModels y Composable/XML.

::: details Ver Implementación (Repository Pattern)
```kotlin
// 1. DOMINIO (Puro, sin Android)
data class User(val id: String, val name: String)

interface UserRepository { // EL PUERTO (Contrato)
    suspend fun save(user: User)
}

class CreateUserUseCase(private val repo: UserRepository) {
    suspend operator fun invoke(name: String) {
        if(name.isBlank()) throw Exception("Nombre vacío")
        repo.save(User("1", name))
    }
}

// 2. DATA (Infraestructura)
class RoomUserRepository(private val dao: UserDao) : UserRepository { // EL ADAPTADOR
    override suspend fun save(user: User) {
        // Convierte objeto puro a entidad de base de datos (Room Entity)
        dao.insert(UserEntity(user.id, user.name))
    }
}
```
**Ventaja:** Si mañana Google mata Room y saca otra cosa, tu Lógica de Negocio (CreateUserUseCase) NO TIENE QUE CAMBIAR.
:::

== DAW (Backend - PHP)

**Contexto:**
En el backend, el mayor riesgo es acoplarse a la Base de Datos. Si escribes sentencias SQL dentro de tu lógica de negocio, estás atrapado.
Clean Architecture te obliga a definir una interfaz `Repository` primero.

::: details Ver Implementación (Hexagonal)
```php
<?php
// --- CAPA DE DOMINIO (El Rey) ---
class User {
    public function __construct(public string $name) {}
}

interface UserRepository { // PUERTO
    public function save(User $user): void;
}

class RegisterUser { // CASO DE USO
    public function __construct(private UserRepository $repo) {}
    
    public function execute($name) {
        $user = new User($name);
        $this->repo->save($user);
    }
}

// --- CAPA DE INFRAESTRUCTURA (El Pueblo) ---
class MySQLUserRepository implements UserRepository { // ADAPTADOR
    public function save(User $user): void {
        // SQL Específico
        DB::table('users')->insert(['name' => $user->name]);
    }
}

// --- INYECCIÓN (Wiring) ---
// Le damos al Rey lo que necesita, pero él no sabe qué es exactamente.
$repo = new MySQLUserRepository(); 
$useCase = new RegisterUser($repo);
?>
```
:::

== ASIR (K8s - Cloud Agnostic)

**Contexto:**
En la nube, el "Puerto" es el recurso abstracto que pides (Ej: Disco), y el "Adaptador" es lo que te da la nube (AWS EBS, Google Disk, Azure Disk).
Esto te permite ser **Cloud Agnostic**: tu definición de aplicación es la misma, da igual dónde corra.

::: details Ver Implementación (StorageClass)
```yaml
# 1. EL PUERTO (PersistentVolumeClaim - PVC)
# El desarrollador dice: "Necesito 10GB de disco". No sabe de marcas.
kind: PersistentVolumeClaim
apiVersion: v1
metadata:
  name: mi-disco
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 10Gi

# 2. EL ADAPTADOR (StorageClass)
# El Administrador configura esto. 
# Si estamos en AWS, usa el driver moderno CSI (ebs.csi.aws.com).
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
provisioner: ebs.csi.aws.com # <--- El Adaptador Real (Driver CSI)
parameters:
  type: gp3
```
:::

::::

## 3. Inyección de Dependencias (IoC)

La inyección de dependencias consiste en "inyectar" (pasar) las dependencias que una clase necesita desde fuera, en lugar de que la clase las cree internamente. Esto se hace típicamente en el constructor, setters o interfaces.

### Estrategias de Implementación

:::: tabs

== DAM (Python)

**Contexto**

Una clase _ServicioEmail_ que envía emails, pero depende de un _Enviador_ (que podría ser SMTP real o mock para tests). Sin DI, _ServicioEmail_ crearía el enviador internamente (acoplamiento alto). Con DI, lo inyectamos desde fuera.

::: details Ver Implementación 

```python
# Sin DI: Acoplamiento alto (ServicioEmail crea su propia dependencia)
class EnviadorSMTP:
    def enviar(self, mensaje: str):
        print(f"Enviando email via SMTP: {mensaje}")

class ServicioEmailSinDI:
    def __init__(self):
        self.enviador = EnviadorSMTP()  # Crea la dependencia internamente → difícil de cambiar/testear

    def enviar_notificacion(self, mensaje: str):
        self.enviador.enviar(mensaje)

# Con DI: Inyectamos la dependencia (más flexible)
from abc import ABC, abstractmethod

# Interfaz para el enviador (puerto abstracto)
class Enviador(ABC):
    @abstractmethod
    def enviar(self, mensaje: str):
        pass

# Implementación concreta (adaptador)
class EnviadorSMTP(Enviador):
    def enviar(self, mensaje: str):
        print(f"Enviando email via SMTP: {mensaje}")

# Otra implementación (para tests o email fake)
class EnviadorFake(Enviador):
    def enviar(self, mensaje: str):
        print(f"Enviando email FAKE: {mensaje}")

class ServicioEmailConDI:
    def __init__(self, enviador: Enviador):  # Inyección por constructor
        self.enviador = enviador  # Dependencia inyectada desde fuera

    def enviar_notificacion(self, mensaje: str):
        self.enviador.enviar(mensaje)

# SIMULACIÓN DE USO
if __name__ == "__main__":
    # Uso normal: Inyectamos el enviador real
    servicio = ServicioEmailConDI(EnviadorSMTP())
    servicio.enviar_notificacion("¡Hola mundo!")  # Salida: "Enviando email via SMTP: ¡Hola mundo!"

    # Para tests: Inyectamos un fake
    servicio_test = ServicioEmailConDI(EnviadorFake())
    servicio_test.enviar_notificacion("Test")  # Salida: "Enviando email FAKE: Test"
```

:::

== DAM (Móvil - Koin)

**Contexto:**
En Kotlin, **Koin** es un framework súper ligero. Defines "Módulos" (instrucciones de ensamblaje) y luego pides los objetos mágicamente.

::: details Ver Implementación (Koin Modules)
```kotlin
// 1. DEFINICIÓN DEL MÓDULO (Las instrucciones)
val appModule = module {
    // "Cuando alguien pida UserRepository, dale un RoomUserRepository"
    single<UserRepository> { RoomUserRepository(get()) }
    
    // "Cuando alguien pida el ViewModel, constrúyelo inyectándole lo que necesite"
    viewModel { UserViewModel(get()) } 
}

// 2. USO EN LA ACTIVIDAD
class UserActivity : AppCompatActivity() {
    // ¡Magia! No hacemos 'new'. Koin busca las instrucciones y nos da el objeto listo.
    private val viewModel: UserViewModel by viewModel()
}
```
:::

== DAW (Backend - Laravel)

**Contexto:**
Laravel tiene el **Service Container** más potente de PHP. Muchas veces no tienes ni que configurar nada: si pides una clase concreta, él intenta crearla sola. Para Interfaces, usas `bind`.

::: details Ver Implementación (ServiceProvider)
```php
<?php
// AppServiceProvider.php
public function register() {
    // Enseñamos a Laravel: "Si alguien pide la Interfaz, dale la clase MySQL"
    $this->app->bind(UserRepository::class, MySQLUserRepository::class);
}

// UserController.php
class UserController extends Controller {
    // Inyección automática en el constructor
    public function __construct(private UserRepository $repo) {
        // Laravel ve el tipo 'UserRepository', mira sus notas, 
        // crea una instancia de 'MySQLUserRepository' y te la da.
    }
}
?>
```
:::

== ASIR (K8s - Service Discovery)

**Contexto:**
En Kubernetes, el "Contenedor de Inyección" es el **DNS**.
Tú no conectas a la IP `10.23.1.55` (que sería como hacer `new ObjetoConcreto`).
Tú conectas al nombre `postgres-db` (que es la Interfaz).
Kubernetes resuelves ese nombre a la IP correcta en ese momento.

::: details Ver Implementación (Service DNS)
```yaml
# Tu aplicación (Pod)
apiVersion: v1
kind: Pod
spec:
  containers:
  - name: app
    image: mi-app
    env:
    # Inyección de Dependencia por Configuración
    - name: DB_HOST
      value: "postgres-svc" 
      # No ponemos IPs. Ponemos el nombre del Servicio.
```

**Flujo:**
1.  App pide conectar a `postgres-svc`.
2.  K8s DNS (el IoC Container) intercepta la llamada.
3.  K8s busca qué Pod de base de datos está vivo.
4.  K8s te conecta a la IP `192.168.1.5` sin que tú lo sepas.
:::

::::