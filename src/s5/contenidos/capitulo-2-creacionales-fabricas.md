# Patrones Creacionales: Fábricas y Prototipos

Mientras que el **Singleton** se preocupa por la *unicidad*, los patrones que veremos ahora se preocupan por la **flexibilidad** a la hora de crear objetos.

Usar `new Coche()` directamente es fácil, pero rígido. ¿Y si mañana en vez de un `Coche` necesitas un `CocheElectrico`? Tienes que cambiar el código en todos los sitios donde pusiste `new`. Las fábricas arreglan esto.

## 1. Factory Method (El especialista)

**Propósito:** Delegar la creación de objetos a una clase especializada (la fábrica), para que tu código principal no se preocupe de los detalles.

> [!TIP] Analogía: El Jefe de Logística
> Imagina un **Jefe de Logística**. Un cliente pide "Transporte". Al jefe no le importa si el paquete viaja en **Camión**, **Barco** o **Avión**. Él delega la orden a la "Fábrica de Transporte", y ella decide qué vehículo usar según la urgencia.

```mermaid
graph LR
    Client[Cliente] -->|Pide 'Transporte'| Factory[Fábrica Logística]
    Factory -.->|Decide y crea| Truck[Camión]
    Factory -.->|Decide y crea| Ship[Barco]
    Truck -->|Entrega| Client
    Ship -->|Entrega| Client
```

> [!NOTE] Matiz Teórico
> Usamos una implementación estática (**Simple Factory**) por simplicidad. El patrón original *Factory Method* usa **herencia** (clases abstractas `Creador` con subclases `CreadorMaritimo`, `CreadorTerrestre`) para delegar la creación.

### 🛠️ Estrategias de Implementación

:::: tabs

== DAM (Móvil - Kotlin)

**Contexto:**
En aplicaciones móviles, a menudo manejamos diferentes tipos de estados o notificaciones que comparten una estructura común pero tienen comportamientos distintos.
Kotlin ofrece las **Sealed Classes** (Clases Selladas) que son perfectas para este patrón. Funcionan como una jerarquía cerrada donde el compilador conoce todos los posibles subtipos, permitiendo crear "fábricas" seguras y exhaustivas con `when`.

::: details Ver Implementación (Sealed Classes)
```kotlin
// 1. Jerarquía Cerrada (Producto)
sealed class Notificacion {
    abstract fun enviar(mensaje: String)
    
    // Subclase concreta 1
    object Email : Notificacion() {
        override fun enviar(mensaje: String) = println("📧 Enviando Email: $mensaje")
    }
    
    // Subclase concreta 2
    object Push : Notificacion() {
        override fun enviar(mensaje: String) = println("📲 Enviando Push: $mensaje")
    }
}

// 2. La Fábrica (Creator)
object NotificacionFactory {
    fun crear(tipo: String): Notificacion {
        return when(tipo.lowercase()) {
            "email" -> Notificacion.Email
            "push" -> Notificacion.Push
            else -> throw IllegalArgumentException("Tipo desconocido: $tipo")
        }
    }
}

// USO
fun main() {
    // El código cliente no necesita saber cómo se construyen las notificaciones
    val noti = NotificacionFactory.crear("push")
    noti.enviar("Tu pedido ha salido")
}
```
:::

== DAM (Python)

**Contexto:**
En Python no hay _sealed classes_ nativas, pero usamos una clase base abstracta con el módulo _abc_ (Abstract Base Classes) una herramienta del estándar de Python para forzar implementación de métodos abstractos.

> [!NOTE] 
> Recuerda que una clase abstracta no se puede instanciar directamente. El decorador _@abstractmethod_ implica que ese método debe implementarse en las subclases.

::: details Ver Implementación (Clases abstractas)
```python
# 1. Jerarquía Cerrada (Producto)
from abc import ABC, abstractmethod

class Notificacion(ABC):
    @abstractmethod
    def enviar(self, mensaje: str):
        pass

    # Subclase concreta 1 (Usamos singleton)
    class Email(Notificacion):
        _instancia = None

        def __new__(cls):
            if cls._instancia is None:
                cls._instancia = super().__new__(cls)
            return cls._instancia

        def enviar(self, mensaje: str):
            print(f"Enviando Email: {mensaje}")

    # Subclase concreta 2  (Usamos singleton)
    class Push(Notificacion):
        _instancia = None

        def __new__(cls):
            if cls._instancia is None:
                cls._instancia = super().__new__(cls)
            return cls._instancia

        def enviar(self, mensaje: str):
            print(f"Enviando Push: {mensaje}")

# 2. La Fábrica (Creator)
class NotificacionFactory:
    @staticmethod
    def crear(tipo: str) -> Notificacion:
        tipo_lower = tipo.lower()
        if tipo_lower == "email":
            return Notificacion.Email()
        elif tipo_lower == "push":
            return Notificacion.Push()
        else:
            raise ValueError(f"Tipo desconocido: {tipo}")

# SIMULACIÓN DE USO
if __name__ == "__main__":
    # El código cliente no necesita saber cómo se construyen las notificaciones
    noti = NotificacionFactory.crear("push")
    noti.enviar("Tu pedido ha salido")
```
:::

== DAW (Backend - PHP)

**Contexto:**
En PHP 8.1+ introdujeron los **Enums**, que combinados con la expresión `match`, hacen que el Factory Method sea increíblemente limpio y seguro.
Antes usábamos strings mágicos ("email", "sms") que causaban errores por typos. Ahora usamos tipos estrictos.

::: details Ver Implementación (Enums + Match)
```php
<?php
// 1. Interfaz común (Producto)
interface MetodoPago {
    public function pagar(float $cantidad): void;
}

// 2. Clases concretas
class Paypal implements MetodoPago {
    public function pagar(float $cantidad): void { echo "💸 Pagado $cantidad con Paypal\n"; }
}
class Tarjeta implements MetodoPago {
    public function pagar(float $cantidad): void { echo "💳 Pagado $cantidad con Tarjeta\n"; }
}

// 3. Tipos válidos (Enum)
enum TipoPago {
    case PAYPAL;
    case TARJETA;
}

// 4. La Fábrica
class PasarelaFactory {
    public static function crear(TipoPago $tipo): MetodoPago {
        return match($tipo) {
            TipoPago::PAYPAL => new Paypal(),
            TipoPago::TARJETA => new Tarjeta(),
        };
    }
}

// USO
$pago = PasarelaFactory::crear(TipoPago::TARJETA);
$pago->pagar(99.90);
?>
```
:::

== ASIR (Infraestructura - Terraform)

**Contexto:**
En el mundo de la Infraestructura como Código (IaC), **los Módulos de Terraform son Fábricas**.
Tú (el cliente) no quieres escribir las 200 líneas de código necesarias para configurar un servidor AWS con sus Security Groups, IPs, Discos, y Tags.
En su lugar, llamas a un Módulo ("La Fábrica"), le pasas 3 parámetros, y él te "fabrica" toda la infraestructura.

::: details Ver Implementación (Módulo Terraform)
```hcl
# main.tf (El Cliente llamando a la Fábrica)

# Fábrica de Servidores Web
module "web_server_cluster" {
  source = "./modules/services/web-server-cluster" # <--- Esta es la Fábrica
  
  # Parámetros (Inputs de la fábrica)
  cluster_name           = "webservers-prod"
  instance_type          = "t2.medium"
  min_size               = 2
  max_size               = 10
}

# La magia ocurre dentro de ./modules/... donde se definen
# los recursos reales (aws_launch_configuration, aws_autoscaling_group, etc.)
```
:::

::::

## 2. Builder (El arquitecto paso a paso)

**Propósito:** Construir objetos complejos paso a paso.
A veces, un objeto necesita 20 parámetros para crearse. Tener un constructor con 20 argumentos es una pesadilla (`new Objeto(true, false, null, 10, "rojo", ...)`). ¿Qué significaba el tercer `null`? Nadie lo sabe.

**Solución:** Métodos encadenables con nombres claros.

### 🛠️ Estrategias de Implementación

:::: tabs

== DAM (Móvil - Kotlin)

**Contexto:**
En Kotlin, el patrón Builder a menudo se sustituye por **Argumentos con Nombre** y valores por defecto. Sin embargo, para construcciones muy complejas (como peticiones HTTP o diálogos de UI), seguimos usando Builders que devuelven `this` o usamos funciones de extensión `apply`.

::: details Ver Implementación (Builder Clásico)
> [!NOTE] Kotlin moderno
> En Kotlin, este patrón suele sustituirse por **Argumentos con nombre** (ej: `Hamburguesa(queso = true, bacon = true)`). Usamos Builder solo cuando la construcción es extremadamente compleja o dinámica.

```kotlin
class Hamburguesa private constructor(
    val queso: Boolean,
    val bacon: Boolean,
    val lechuga: Boolean
) {
    // Clase anidada Builder
    class Builder {
        private var queso = false
        private var bacon = false
        private var lechuga = false

        // Fluent Interface: devuelve 'Builder'
        fun conQueso() = apply { this.queso = true }
        fun conBacon() = apply { this.bacon = true }
        fun conLechuga() = apply { this.lechuga = true }

        fun build() = Hamburguesa(queso, bacon, lechuga)
    }
}

// USO
val miCena = Hamburguesa.Builder()
    .conQueso()
    .conBacon()
    .build()
```
:::

== DAM (Python)

**Contexto:**
Al igual que en Kotlin, en Python, el patrón Builder tradicional se usa menos frecuentemente que en lenguajes como Java, porque Python ofrece alternativas nativas más simples y elegantes com oson los Argumentos nombrados (named arguments) y los valores por defecto

```python
class Hamburguesa:
    def __init__(self, queso=False, bacon=False, lechuga=False):
        self.queso = queso
        self.bacon = bacon
        self.lechuga = lechuga

# Uso
mi_cena = Hamburguesa(queso=True, bacon=True)
```

Se usa Builder solo para casos complejos (muchos params opcionales, validaciones en setters...).

::: details Ver Implementación (Builder)

```python
class Hamburguesa:
    def __init__(self, queso: bool, bacon: bool, lechuga: bool):
        # Constructor privado: solo se llama desde el Builder.
        # En Python no hay 'private' nativo, pero usamos convención con _ o simplemente lo documentamos.
        self.queso = queso
        self.bacon = bacon
        self.lechuga = lechuga

    # Clase anidada Builder
    class Builder:
        def __init__(self):
            # Valores por defecto (inicializamos a False).
            self.queso = False
            self.bacon = False
            self.lechuga = False

        def con_queso(self):
            self.queso = True
            return self

        def con_bacon(self):
            self.bacon = True
            return self

        def con_lechuga(self):
            self.lechuga = True
            return self

        def build(self):
            # Crea y devuelve la instancia de Hamburguesa.
            return Hamburguesa(self.queso, self.bacon, self.lechuga)

# SIMULACIÓN DE USO
if __name__ == "__main__":
    mi_cena = Hamburguesa.Builder() \
        .con_queso() \
        .con_bacon() \
        .build()

    # Imprimir para verificar
    print(f"Hamburguesa con queso: {mi_cena.queso}, bacon: {mi_cena.bacon}, lechuga: {mi_cena.lechuga}")
```
:::

== DAW (Backend - PHP)

**Contexto:**
En PHP, el patrón Builder es ubicuo en **Query Builders** (como Eloquent en Laravel o Doctrine). Permite construir consultas SQL complejas de forma programática y legible, añadiendo cláusulas `where`, `orderBy`, etc., paso a paso.

::: details Ver Implementación (Fluent Setters)
```php
<?php
class SqlQueryBuilder {
    private string $table;
    private array $select = ["*"];
    private array $wheres = [];

    public function from(string $table): self {
        $this->table = $table;
        return $this; // Clave: Retornar $this
    }

    public function select(string ...$fields): self {
        $this->select = $fields;
        return $this;
    }

    public function where(string $field, string $value): self {
        $this->wheres[] = "$field = '$value'";
        return $this;
    }

    public function getSQL(): string {
        $sql = "SELECT " . implode(", ", $this->select) . " FROM " . $this->table;
        if (!empty($this->wheres)) {
            $sql .= " WHERE " . implode(" AND ", $this->wheres);
        }
        return $sql;
    }
}

// USO
$sql = (new SqlQueryBuilder())
    ->from("users")
    ->select("id", "email")
    ->where("active", "1")
    ->getSQL();

echo $sql; 
// Output: SELECT id, email FROM users WHERE active = '1'
?>
```
:::

::::

## 3. Prototype (La Clonación)

**Propósito:** Crear nuevos objetos copiando (clonando) uno que ya existe.
Es útil cuando crear un objeto desde cero es muy lento o costoso (ej: requiere consultar una base de datos o descargar archivos).

> [!TIP] Analogía: La Fotocopiadora
> Imagina la **fotocopiadora**. Tienes un documento oficial sellado. Si necesitas 10 copias, no rellenas 10 documentos a mano. Fotocopias el original.

### 🛠️ Estrategias de Implementación

:::: tabs

== ASIR (Infraestructura - Docker)

**Contexto:**
En sistemas, este es **el patrón más usado** aunque no le llames así.
Instalar un Sistema Operativo, instalar dependencias y configurar una App tarda horas.
¿Qué hacemos? Lo hacemos una vez, creamos una **Imagen (Prototipo)** y luego arrancamos 1000 contenedores clonados de esa imagen en milisegundos.

::: details Ver Implementación (Docker)
```bash
# 1. Crear el Prototipo (Imagen)
# El Dockerfile define cómo es la "Célula Madre"
docker build -t mi-app-prototipo:v1 .

# ... Pasa el tiempo ...

# 2. Clonar instancias (Contenedores)
# docker run usa la técnica Copy-on-Write. Arranque instantáneo.
docker run -d --name worker-1 mi-app-prototipo:v1
docker run -d --name worker-2 mi-app-prototipo:v1
```
:::

== DAM (Móvil - Kotlin)

**Contexto:**
En Kotlin, todas las `data class` vienen con un método `copy()` nativo. Esto es el patrón Prototype implementado en el lenguaje. Es fundamental para arquitecturas tipo MVI/Redux donde el estado es inmutable: creas un nuevo estado copiando el anterior y cambiando solo un campo.

::: details Ver Implementación (Data Class Copy)
```kotlin
data class Configuracion(
    val tema: String,
    val notificaciones: Boolean,
    val volumen: Int
)

// Objeto base complejo
val configOriginal = Configuracion("Dark", true, 50)

// CREAR COPIA MODIFICADA (Prototype)
// No hacemos 'new Configuracion(...)', copiamos la anterior
val configSilencio = configOriginal.copy(volumen = 0)

println(configSilencio) 
// Output: Configuracion(tema=Dark, notificaciones=true, volumen=0)
```
::

== DAM (Python)

**Contexto:**
En Python existen varias opciones, por ejemplo usar _copy.copy(obj)_, pero lo más habitual a partir de python 3.7 es usar dataclasses (es necesario importar el módulo dataclasses).

::: details Ver Implementación (Dataclasses)
```python
# Patrón Prototype en Python: Usamos dataclass que genera automáticamente __init__, __repr__, etc.
# Para 'copy', usamos dataclass.replace() para clonar y modificar atributos selectivamente.
from dataclasses import dataclass, replace

@dataclass
class Configuracion:
    tema: str
    notificaciones: bool
    volumen: int

# Objeto base complejo
config_original = Configuracion("Dark", True, 50)

# CREAR COPIA MODIFICADA (Prototype)
# No hacemos Configuracion(...) desde cero; clonamos la anterior y modificamos solo lo necesario
config_silencio = replace(config_original, volumen=0)
print(config_silencio)
# Output: Configuracion(tema='Dark', notificaciones=True, volumen=0)
```

:::

== DAW (Backend - PHP)

**Contexto:**
PHP tiene una palabra clave `clone`. Cuando clonas un objeto, se crea una copia superficial. Si quieres clonar también los objetos internos (Deep Copy), debes implementar el método mágico `__clone`.

::: details Ver Implementación (Clone)
```php
<?php
class Documento {
    public $titulo;
    public $fecha;

    public function __clone() {
        // Al clonar, actualizamos la fecha "automáticamente"
        $this->fecha = date("Y-m-d H:i:s");
    }
}

$doc1 = new Documento();
$doc1->titulo = "Informe Anual";
$doc1->fecha = "2020-01-01";

// CLONACIÓN
$doc2 = clone $doc1;
// $doc2 tiene el mismo título, pero fecha actual
?>
```
:::

::::

## ⚖️ Resumen

| Patrón             | Para qué sirve                               | Complejidad |
| :----------------- | :------------------------------------------- | :---------- |
| **Factory Method** | Un "Jefe" decide qué clase crear.            | Baja        |
| **Builder**        | Construye objetos complejos paso a paso.     | Media       |
| **Prototype**      | Copia objetos existentes para ir más rápido. | Baja        |
