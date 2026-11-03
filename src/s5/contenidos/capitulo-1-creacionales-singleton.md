# Patrones Creacionales: Singleton

El patrón **Singleton** (Instancia Única) es uno de los más conocidos.

**Su objetivo es simple:** asegurar que una clase solo tenga **una instancia** y proporcionar un **punto de acceso global** a ella.

Imagina que en tu instituto hay **una sola megafonía**. No importa si estás en el aula de informática, en la cafetería o en secretaría; si alguien quiere dar un aviso, usa *la* megafonía. No hay 20 megafonías distintas, es la misma para todos. Eso es un Singleton.

En desarrollo, usamos Singleton para cosas que deben ser únicas: la conexión a la base de datos, el gestor de configuración, el sistema de logs o el balón en un juego de baloncesto.

## Concepto

> [!TIP] Analogía: El Gobierno
> Un país solo tiene **un Gobierno oficial**.
> *   Si hubiera dos gobiernos mandando a la vez, sería un caos.
> *   "El Gobierno" es un punto de acceso global. Todos saben a quién referirse.

### Diagrama de Clases

El truco es hacer el constructor `private` (privado) para que nadie pueda hacer `new Singleton()`, y ofrecer un método mágico `getInstance()` que te de siempre la misma instancia.

```mermaid
classDiagram
    class Singleton {
        - static instance: Singleton
        - constructor()
        + static getInstance() : Singleton
        + operation()
    }
    note for Singleton "El constructor es PRIVADO.
    Solo getInstance() crea la instancia,
    y solo si no existe ya."
```

## El Problema que Resuelve

1.  **Conflictos:** Si dos partes del programa escriben en el mismo archivo de log a la vez, se lía. Singleton coordina el acceso.
2.  **Ahorro:** Crear una conexión a Base de Datos cuesta mucho. Mejor crearla una vez y reutilizarla.

## Estrategias de Implementación

Aquí tienes cómo se suele implementar este patrón en diferentes áreas.

:::: tabs

== DAM (Móvil - Kotlin)

**Contexto:**
En Android, el patrón Singleton es extremadamente común para gestionar recursos costosos como la Base de Datos (bda) o las preferencias de usuario. Kotlin simplifica esto enormemente: en lugar de escribir código boilerplate "anti-duplicación", el propio lenguaje ofrece la palabra clave `object`.

Al declarar una clase como `object`, Kotlin garantiza a nivel de compilador que **solo existirá una instancia** en toda la memoria de la aplicación. Es seguro (thread-safe) y "lazy" (se crea solo cuando se usa por primera vez).

```mermaid
graph TD
    A[Activity Login] -->|Llama| DB[Object Database]
    B[Activity Perfil] -->|Llama| DB
    C[Service Background] -->|Llama| DB
    style DB fill:#f9f,stroke:#333,stroke-width:4px
```

::: details Ver Implementación (Código Kotlin)
```kotlin
// Singleton nativo de Kotlin: Usamos 'object' en vez de 'class'
object DatabaseConnection {
    // El bloque init equivale al constructor.
    // Se ejecuta una ÚNICA vez, la primera vez que alguien llame a DatabaseConnection.
    init {
        println("🔄 [Sistema] Estableciendo conexión única con la Base de Datos...")
    }
    
    fun query(sql: String) {
        println("💾 [BD] Ejecutando: $sql")
    }
}

// SIMULACIÓN DE USO
fun main() {
    println("--- Inicio de App ---")
    
    // Primera llamada: Se ejecuta el 'init' y se conecta.
    DatabaseConnection.query("SELECT * FROM usuarios")
    
    // Segunda llamada: YA está conectado. Reutiliza la instancia existente.
    DatabaseConnection.query("UPDATE config SET theme='dark'")
    
    println("--- Fin de App ---")
}
```
:::

== DAM (Python)

En Python, el _Singleton_ no es nativo, pero se puede implementar fácilmente sobrescribiendo el método __new__ en una clase. __new__ controla la creación de la instancia: podemos comprobar si ya existe una y devolverla en lugar de crear una nueva. Esto asegura que solo haya una instancia única en toda la ejecución del programa.

::: details Ver Implementación (Código Python)
```python
# Singleton en Python: Usamos una clase normal, pero sobrescribimos __new__ para controlar la creación.
class DatabaseConnection:
    # Atributo de clase para almacenar la instancia única (empieza en None).
    _instancia = None

    def __new__(cls, *args, **kwargs):
        # Si no existe instancia, creamos una (esto se ejecuta SOLO la primera vez).
        if cls._instancia is None:
            print("[Sistema] Estableciendo conexión única con la Base de Datos...")
            cls._instancia = super().__new__(cls)  # Creamos la instancia real llamando al __new__ de la superclase.
        # Siempre devolvemos la misma instancia (reutilización).
        return cls._instancia

    # __init__ se ejecuta después de __new__, pero en un Singleton lo llamamos SOLO la primera vez.
    def __init__(self):
        # Para evitar reinicializar si ya existe (en Python, __init__ se llama cada vez que se "crea", pero como __new__ devuelve la misma, lo protegemos).
        if hasattr(self, '_inicializado'):
            return
        self._inicializado = True  # Marca como inicializado para no repetir.

        # TODO inicialización real (conexión a BD, etc.), pero se ejecuta SOLO una vez.

    def query(self, sql: str):
        print(f"[BD] Ejecutando: {sql}")

# SIMULACIÓN DE USO 
if __name__ == "__main__":
    print("--- Inicio de App ---")
    
    # Primera llamada: Se ejecuta __new__ (crea e inicializa), conecta.
    DatabaseConnection().query("SELECT * FROM usuarios")
    
    # Segunda llamada: Reutiliza la instancia existente (NO reconecta).
    DatabaseConnection().query("UPDATE config SET theme='dark'")
    
    print("--- Fin de App ---")
```
:::

== DAW (Backend - PHP)

**Contexto:**
En el desarrollo Web tradicional, cada petición HTTP es un mundo nuevo. Sin embargo, dentro de una misma ejecución (script), queremos evitar reconectar a la base de datos 20 veces si llamamos a 20 funciones distintas que necesitan datos.

En PHP, no tenemos `object` como en Kotlin. Usamos el **método estático clásico**: una variable estática privada guarda la instancia. Si la variable está vacía, creamos el objeto. Si ya tiene algo, devolvemos eso.

```mermaid
sequenceDiagram
    participant App
    participant Singleton
    
    App->>Singleton: getInstance()
    alt Instancia es null
        Singleton->>Singleton: new Singleton()
    end
    Singleton-->>App: Retorna Instancia Única
```

::: details Ver Implementación (Código PHP)
```php
<?php
class DatabaseConnection {
    // 1. Variable estática para guardar la ÚNICA instancia
    private static ?self $instance = null;
    
    // 2. Constructor PRIVADO: Nadie puede hacer 'new DatabaseConnection()' desde fuera
    private function __construct() {
        echo "🔌 Conectando a MySQL... (Esto solo debe salir una vez)\n";
    }
    
    // 3. Método Estático: El portero que controla el acceso
    public static function getInstance(): self {
        if (self::$instance === null) {
            // Si no existe, la creamos ahora
            self::$instance = new self();
        }
        // Si ya existe, devolvemos la guardada
        return self::$instance;
    }
    
    // 4. BLOQUEO DE CLONACIÓN: Evita que alguien haga `clone $db`
    private function __clone() { }

    // 5. BLOQUEO DE DESERIALIZACIÓN: Evita recuperar otra instancia de un string serializado
    public function __wakeup() {
        throw new Exception("No puedes deserializar un Singleton.");
    }
    
    public function query($sql) {
        echo "🚀 Query: $sql\n";
    }
}

// USO
// $db = new DatabaseConnection(); // ❌ ERROR FATAL: Constructor privado
// $copia = clone $db1;            // ❌ ERROR FATAL: Clonación privada

$db1 = DatabaseConnection::getInstance(); // Crea la conexión
$db1->query("SELECT * FROM users");

$db2 = DatabaseConnection::getInstance(); // REUTILIZA la misma conexión
$db2->query("DELETE FROM logs");

// $db1 y $db2 son EXACTAMENTE el mismo objeto en memoria
?>
```
:::

== ⚙️ ASIR (Infraestructura - Bash)

**Contexto:**
Para un Administrador de Sistemas, "Singleton" tiene un significado vital: **Concurrencia**.
¿Qué pasa si tienes un script de Copia de Seguridad programado para ejecutarse cada hora, pero hoy la copia tarda 90 minutos?
*   A las 10:00 arranca la copia A.
*   A las 11:00 arranca la copia B (mientras A sigue escribiendo).
*   **Resultado:** Archivos corruptos y disco saturado.

Para evitar esto, usamos el patrón Singleton mediante **Ficheros de Bloqueo (Lock Files)**. El primer script crea un archivo "estoy_ocupado.lock". Si el segundo script ve ese archivo, se detiene inmediatamente.

::: details Ver Implementación (Script Bash)
```bash
#!/bin/bash

# Definimos el archivo "semáforo"
LOCK_FILE="/var/tmp/mi_backup_critico.lock"

# Descriptor de archivo 200 (número arbitrario) asociado al lock file
# Usamos un número alto para no chocar con stdin(0), stdout(1) o stderr(2)
exec 200>$LOCK_FILE

# Intentamos adquirir el bloqueo EXCLUSIVO (-x) y NO BLOQUEANTE (-n)
# Si falla, significa que otro proceso ya tiene el bloqueo
flock -n 200 || { 
    echo "⚠️  ALERTA: El script ya está en ejecución."
    echo "   (Singleton activo: He detectado que $LOCK_FILE está bloqueado)"
    exit 1
}

# --- ZONA CRÍTICA: Solo una instancia puede llegar aquí ---

echo "✅ [$(date)] Soy la Instancia Maestra. Iniciando Backup..."

# Simulamos una tarea larga
sleep 5 

echo "🏁 [$(date)] Backup finalizado correctamente."

# Al terminar el script, el sistema libera automáticamente el bloqueo (flock)
```
:::

::::

## ⚖️ Discusión

El Singleton es útil pero peligroso si se abusa.

| Ventajas ✅                                                                           | Desventajas ❌                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Control estricto:** Tienes certeza absoluta de cómo y cuándo se accede al recurso. | **Dificulta el Testing:** Los Singletons conservan estado entre tests. *(Ej: El Test A cambia el idioma a "Japonés". El Test B empieza, espera "Español", pero se encuentra "Japonés" y falla).* |
| **Ahorro de Memoria:** Evita la creación redundante de objetos pesados.              | **Oculta Dependencias:** Al ser accesibles globalmente, no sabes qué clases dependen realmente de él hasta que cambias algo y todo explota.                                                      |

> [!TIP]
> Úsalo solo para cosas que REALMENTE sean únicas (Logs, Configuración, Drivers). Para lo demás, mejor pasar los objetos como parámetros (Inyección de Dependencias).
