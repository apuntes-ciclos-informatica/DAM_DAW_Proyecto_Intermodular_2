# TDD y BDD

## TDD: el ciclo rojo-verde-refactor

**Test-Driven Development** invierte el orden habitual: primero escribes una prueba que falla, luego el código mínimo que la hace pasar, luego limpias.

```mermaid
graph LR
    R["🔴 ROJO<br/>Escribes un test<br/>que falla"] --> V["🟢 VERDE<br/>Código mínimo<br/>que lo hace pasar"]
    V --> A["🔵 REFACTOR<br/>Limpia el código<br/>sin romper el test"]
    A --> R
```

Reglas del ciclo (versión estricta, la de Kent Beck):

1. No escribas código de producción si no hay un test que falle.
2. No escribas más test del necesario para fallar (ni un `assert` de más).
3. No escribas más código del necesario para pasar el test.

La tercera regla es la que cuesta: en cuanto ves el diseño completo, quieres escribirlo entero. TDD te obliga a que el diseño emerja de los casos, no al revés.

### Un ciclo completo en TaskFlow

Requisito (sesión 3): *«Una tarea de un sprint vence 14 días después de su creación. Si se crea un viernes, vence el viernes de dos semanas después. Una tarea no puede vencer en el pasado.»*

**1. Rojo.** El test primero, con un caso real y un límite:

```php
// tests/Unit/TaskDeadlineTest.php
it('vence 14 días después de crearse', function () {
    $task = new Task(createdAt: new DateTimeImmutable('2026-03-02 09:00:00')); // lunes
    expect($task->deadline()->format('Y-m-d'))->toBe('2026-03-16');
});

it('no permite vencimiento en el pasado', function () {
    $task = new Task(createdAt: new DateTimeImmutable('2026-03-02 09:00:00'));
    expect(fn () => $task->deadline(new DateTimeImmutable('2026-03-01')))
        ->toThrow(InvalidArgumentException::class);
});
```

Ejecutas `./vendor/bin/pest tests/Unit/TaskDeadlineTest.php` y falla porque `Task::deadline()` no existe. Ese fallo es lo que queremos: confirma que el test prueba algo.

**2. Verde.** Lo mínimo:

```php
public function deadline(?DateTimeImmutable $forced = null): DateTimeImmutable
{
    if ($forced !== null && $forced < $this->createdAt) {
        throw new InvalidArgumentException('El vencimiento no puede ser anterior a la creación.');
    }

    // Devuelve la fecha ($forced) si existe y no es nula.
    // De lo contrario (operador de fusión de null '??'), toma la fecha de creación
    // de la instancia ($this->createdAt) y le suma 14 días.
    return $forced ?? $this->createdAt->modify('+14 days');
}
```

Verde. No toques nada más.

**3. Refactor.** Ahora sí podemos ir refactorizando, por ejemplo extrayendo la constante `const int DEFAULT_DEADLINE_DAYS = 14`. El test sigue verde en cada paso: es tu red de seguridad.

> [!TIP] Analogía: TDD es el andamio, no la fachada.
> El andamio (los tests) se monta para poder construir la fachada (el código) sin caerte. Al final del proyecto el andamio sigue ahí y sostiene el edificio en cada reforma, pero nadie lo confunde con la fachada: el objetivo no es tener andamios bonitos, es tener un edificio que aguante.

### Ventajas de TDD

| Beneficio | Por qué |
| :--- | :--- |
| **Diseño distinto** | Si probar la clase es incómodo, la clase está mal diseñada: demasiadas dependencias, demasiadas responsabilidades |
| **Cobertura natural** | No persigues el porcentaje: cada línea existe porque un test la pidió |
| **Regresión gratis** | Cada bug se reproduce primero con un test rojo; el arreglo no puede «olvidarse» |
| **Documentación ejecutable** | Los nombres de los tests describen el comportamiento del sistema |
| **Ritmo** | Tareas de 2 minutos |

### Cuándo no forzar TDD

- Prototipos desechables y *spikes* (una tarea corta de investigación) (si el código se va a tirar, no escribas tests).
- Código de interfaz puramente visual (mejor integración de componente o E2E).
- Cuando estás aprendiendo una API nueva: primero explora, luego escribe el test sobre lo aprendido.
- Cuando tienes que arreglar un incendio en producción: primero el parche, luego el test de regresión y el refactor — en ese orden, pero los tres.

## BDD: el comportamiento en lenguaje de negocio

**Behaviour-Driven Development** es TDD con el foco puesto en el comportamiento que le importa al cliente, no en los métodos. La pieza clave son los criterios de aceptación. BDD les da formato.

Para definirlos se utiliza el lenguaje Gherkin

### Gherkin

```gherkin
# features/crear-tarea.feature
Característica: Creación de tareas
  Como miembro de un equipo
  Quiero crear tareas en un sprint
  Para organizar el trabajo de la semana

  Escenario: Crear una tarea válida
    Dado que estoy autenticado como "ana@taskflow.dev"
    Y pertenezco al equipo "Plataforma"
    Cuando creo la tarea "Revisar PR de pagos" en el sprint "Sprint 12"
    Entonces veo la tarea en la columna "Pendientes"
    Y su vencimiento es el 16/03/2026

  Escenario: No se puede crear una tarea sin título
    Dado que estoy autenticado como "ana@taskflow.dev"
    Cuando creo una tarea con el título vacío
    Entonces recibo un error de validación en el campo "título"
    Y la tarea no se guarda
```

Cada línea del escenario es una frase del negocio: **Dado** (contexto), **Cuando** (acción), **Entonces** (resultado observable). Nada de «clic en el botón `#btn-submit`».

### De la historia de usuario al test

El puente es mecánico, y es el ejercicio que más rendimiento da:

| Criterio de aceptación | Escenario Gherkin | Test automatizado |
| :--- | :--- | :--- |
| «Un usuario no puede cerrar un sprint con tareas abiertas» | Dado un sprint con 3 tareas en curso / Cuando cierro el sprint / Entonces recibo un error | `it('no cierra si hay tareas abiertas')` |
| «El tablero carga en menos de 1 s con 500 tareas» | — (es rendimiento, no comportamiento funcional) | Test de carga (k6), no E2E |
| «Solo el dueño puede eliminar una tarea» | Dado otro usuario / Cuando intenta eliminar / Entonces 403 | Feature test de API + E2E opcional |

> [!TIP] Filtrar criterios
> Los criterios de aceptación funcionales van a Gherkin; los no funcionales (rendimiento, seguridad, accesibilidad) van a sus propias herramientas. Si un criterio no se puede escribir como «dado/cuando/entonces», probablemente no es un criterio funcional.

### ¿Cómo paso de Gherkin al test?

Las herramientas más utilizadas para hacer BDD permiten escribir especificaciones en lenguaje natural (sintaxis Gherkiny conectarlas con código ejecutable.

Herramientas

• PHP: Behat (el estándar de facto en el ecosistema PHP/Symfony/Laravel).
• Python: Behave y pytest-bdd (este último integra Gherkin directamente dentro del ecosistema y fixtures de pytest).
• JavaScript / TypeScript: Cucumber.js y Playwright (mediante el paquete playwright-bdd, muy usado hoy en día para E2E).
• Java / C#: Cucumber (JVM) para Java y Reqnroll (sucesor abierto de SpecFlow) para .NET/C#.

La transición ocurre en tres pasos:

 1. Se escribe el escenario en un archivo `.feature`, que define el comportamiento esperado sin mencionar código ni detalles técnicos.
 2. El framework lee las frases y busca coincidencias. La herramienta escanea cada línea (Dado, Cuando, Entonces) y busca en tu código una función que tenga una etiqueta o expresión regular que coincida con esa frase exacta.
 3. Se ejecutan los Step Definitions (Definiciones de pasos). Son funciones normales en tu lenguaje de programación (PHP, Python, JS...) que actúan como pegamento: reciben los parámetros extraídos de la frase y llaman a tu código de producción o a tus aserciones.

**Ejemplo**

 ```text
Característica: Cálculo de fecha límite

  Escenario: Fecha límite por defecto de 14 días
    Dado una tarea creada el "2026-01-01"
    Cuando calculo su fecha límite sin forzar fecha
    Entonces la fecha límite debe ser "2026-01-15"
 ```
```python
from behave import given, when, then
from datetime import date, timedelta

# El decorador @given captura el texto entre llaves como variable
@given('una tarea creada el "{fecha_str}"')
def step_crear_tarea(context, fecha_str):
    context.created_at = date.fromisoformat(fecha_str)

@when('calculo su fecha límite sin forzar fecha')
def step_calcular_deadline(context):
    # Aquí llamas a tu lógica real (ej. DeadlineCalculator)
    context.resultado = context.created_at + timedelta(days=14)

@then('la fecha límite debe ser "{fecha_esperada_str}"')
def step_verificar_deadline(context, fecha_esperada_str):
    fecha_esperada = date.fromisoformat(fecha_esperada_str)
    assert context.resultado == fecha_esperada

```


## Cobertura, mutación y confianza

Un test de mutación (_mutation testing_) sirve para medir la calidad real de tus pruebas, no solo cuántas líneas ejecutan. La herramienta introduce pequeños fallos deliberados (mutantes) en tu código de producción y vuelve a lanzar tus tests.

### Cómo funciona

La herramienta modifica el código (mutantes), ejecuta la suite y cuenta:

- **Mutante muerto**: algún test falló → el test detecta el cambio. Bien.
- **Mutante vivo**: todo pasó → nadie comprueba esa línea. Ahí falta un test.
- **Mutation score** = mutantes muertos / total.

| Stack | Herramienta | Comando |
| :--- | :--- | :--- |
| PHP / Laravel | **Infection** | `./vendor/bin/infection --min-msi=60` |
| JS / TS / Vue | **StrykerJS** | `npx stryker run` |
| Java / Kotlin (JVM) | **PIT (pitest)** | `./gradlew pitest` |
| Python | **mutmut** | `mutmut run` |

Ejemplo de mutante vivo y el test que lo mata:

```php
// Código original
public function isOverdue(DateTimeImmutable $now): bool
{
    return $now > $this->deadline;   // mutante: >=
}

// El test existente
expect($task->isOverdue(new DateTimeImmutable('2026-03-17')))->toBeTrue(); // pasa con > y con >=

// El test que mata al mutante
expect($task->isOverdue($task->deadline()))->toBeFalse(); // justo en el límite
```


```python
def calcular_total(precio: float) -> float:
    if precio > 100:
        return precio * 0.90  # 10% de descuento
    return precio


# test existentes
def test_con_descuento():
    assert calcular_total(150) == 135.0

def test_sin_descuento():
    assert calcular_total(50) == 50.0

# lanzamos mutmut y cambia la función 

def calcular_total(precio: float) -> float:
    if precio >= 100:
        return precio * 0.90  # 10% de descuento
    return precio

# los dos test pasan! Hay un caso que no se controla =100. Añadimos
# otro test 
def test_limite_exacto_sin_descuento():
    assert calcular_total(100) == 100.0
```