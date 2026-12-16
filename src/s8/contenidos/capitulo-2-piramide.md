# La pirámide del testing

## Los niveles de prueba

Cada prueba se puede situar en un nivel según cuánto del sistema pone en juego:

| Nivel | Qué se ejecuta | Qué detecta | Velocidad | Coste de mantenimiento |
| :--- | :--- | :--- | :--- | :--- |
| **Unitario** | Una función, clase o caso de uso, aislado | Errores de lógica, límites, validaciones | Milisegundos | Bajo |
| **Integración** | Varias piezas reales: repositorio + BD, API + cola, módulo + módulo | Contratos mal definidos, SQL, serialización, transacciones | Décimas de segundo | Medio |
| **Sistema / E2E** | La aplicación completa, desde la interfaz o la API pública | Flujos rotos de punta a punta, configuración, permisos | Segundos | Alto |
| **Aceptación (UAT)** | Personas reales usando el sistema | ¿Resuelve el problema? ¿Se entiende? | Horas | Muy alto (manual) |

La pirámide de Mike Cohn dice que la proporción debe ser decreciente: muchas pruebas pequeñas y rápidas, pocas grandes y lentas.

```mermaid
graph TD
    A["🔺 Aceptación / UAT — manuales, pocas<br/>1-2 flujos críticos"]
    B["E2E / Sistema — automatizados, lentos<br/>~10 % del total"]
    C["Integración — BD real, API, colas<br/>~20 % del total"]
    D["Unitarios — rápidos, aislados, deterministas<br/>~70 % del total"]
    A --- B --- C --- D
```

> [!TIP] Analogía: la pirámide es una inspección de obra.
> Los tests unitarios son el nivel: compruebas cada ladrillo con la escuadra antes de ponerlo. Los de integración son la plomada de la pared: comprueban que los ladrillos encajan entre sí. El E2E es abrir el grifo al final: si sale agua, la casa funciona; si no sale, no sabes qué ladrillo está mal. Y nadie hace la prueba del grifo 300 veces al día.

La consecuencia práctica: si tus únicas pruebas son E2E, estás haciendo la prueba del grifo a todas horas y no sabrás por qué falla.

## Test doubles: no todo puede ser real

Un *test double* es un sustituto de una dependencia real. El nombre viene del cine: el doble de acción sustituye al actor en las escenas peligrosas. Hay cinco tipos:

| Doble | Qué hace | 
| :--- | :--- | 
| **Dummy** | Rellena parámetros obligatorios que el test no usa. Solo está ahí para que compile o encaje la firma de la función. |
| **Stub** |  Devuelve respuestas predefinidas o constantes ante llamadas a sus métodos para controlar el escenario de prueba. |
| **Spy** | Stub que además **registra** cómo se le llamó |
| **Mock** | Objeto con **expectativas**: falla si no se le llama como se espera | 
| **Fake** | Implementación real pero simplificada (por ejemplo, usando un diccionario en memoria en lugar de una base de datos real) | 

### Dummy 

```python
# Dummy
class DummyLogger:
    pass  # No necesita métodos porque no se usará

# función a probar
def procesar_pago(monto, logger):
    return monto * 1.21

# test
def test_procesar_pago():
    dummy_logger = DummyLogger()
    resultado = procesar_pago(100, dummy_logger)
    assert resultado == 121.0

```

### Stub

```python
# stub
class StubServicioClima:
    def obtener_temperatura(self, ciudad):
        return 35  # Siempre devuelve 35 grados

# función a probar
def recomendar_ropa(ciudad, servicio_clima):
    if servicio_clima.obtener_temperatura(ciudad) > 30:
        return "Usa ropa ligera"
    return "Lleva abrigo"

# test
def test_recomendar_ropa_calor():
    stub_clima = StubServicioClima()
    assert recomendar_ropa("València", stub_clima) == "Usa ropa ligera"

```

### Spy

```python
# spy
class SpyNotificador:
    def __init__(self):
        self.mensajes_enviados = []

    def enviar(self, mensaje):
        self.mensajes_enviados.append(mensaje)

# función a probar
def registrar_usuario(nombre, notificador):
    notificador.enviar(f"Bienvenido {nombre}")


# test
def test_registrar_usuario_envia_notificacion():
    spy = SpyNotificador()
    registrar_usuario("Ana", spy)
    
    # Verificamos el historial registrado por el spy
    assert len(spy.mensajes_enviados) == 1
    assert spy.mensajes_enviados[0] == "Bienvenido Ana"

```

### Mock
```python
from unittest.mock import Mock

def transferir_dinero(origen, destino, cantidad, banco_api):
    if banco_api.tiene_fondos(origen, cantidad):
        banco_api.ejecutar_transferencia(origen, destino, cantidad)

def test_transferencia_exitosa():
    # Instanciamos un objeto Mock que simulará ser 'banco_api'.
    # No tiene lógica real, pero acepta cualquier llamada a métodos inventados.
    mock_banco = Mock()
    # Le decimos qué debe responder cuando
    # el código de producción llame a 'tiene_fondos'.
    mock_banco.tiene_fondos.return_value = True

    transferir_dinero("CuentaA", "CuentaB", 50, mock_banco)

    # El Mock verifica la interacción exacta
    # A diferencia de un Spy donde
    # se revisa una lista guardada, el Mock trae sus propios métodos de aserción.
    # Aquí verificamos que se llamó a 'tiene_fondos' UNA sola vez y con esos
    # argumentos exactos. Si se llamó 0 o 2 veces, el test falla aquí mismo.
    mock_banco.tiene_fondos.assert_called_once_with("CuentaA", 50)
    # Verificamos que, efectivamente, se dio la orden de transferir el dinero
    # con los parámetros esperados.
    mock_banco.ejecutar_transferencia.assert_called_once_with("CuentaA", "CuentaB", 50)

```

### Fake
```python
class FakeRepositorioUsuarios:
    def __init__(self):
        self.usuarios = {}  # Simula una BD en memoria

    def guardar(self, id_usuario, nombre):
        self.usuarios[id_usuario] = nombre

    def buscar(self, id_usuario):
        return self.usuarios.get(id_usuario)

def test_flujo_usuario():
    repo_fake = FakeRepositorioUsuarios()
    repo_fake.guardar(1, "Carlos")
    
    assert repo_fake.buscar(1) == "Carlos"
    assert repo_fake.buscar(2) is None
```

Reglas que ahorran disgustos:

1. No simules lo que puedes tener de verdad y barato: una BD SQLite en memoria es más fiable que un mock de repositorio.
2. Simula la frontera, no el interior: HTTP, reloj, correo, pasarela de pago, sistema de ficheros, aleatoriedad.
3. Un mock que verifica llamadas internas acopla el test a la implementación: el test falla al refactorizar aunque el comportamiento sea correcto.
4. Nunca un mock con lógica: si tu doble tiene `if`s, probablemente ya es un fake (y probablemente debería ser una implementación en memoria).

## Qué merece un test (y qué no)

No se prueba todo. Se prueba lo que puede romperse en silencio y crear problemas:

| Merece test | No merece test |
| :--- | :--- |
| Reglas de negocio con ramas (`if`, `when`, estados) | Getters/setters, `toString`, DTOs |
| Cálculos: fechas, importes, IVA, prorrateos | Código generado por el framework |
| Validaciones y mensajes de error | Que el framework enrute una URL (ya lo prueba el framework) |
| Permisos y visibilidad (¿quién ve qué?) | Estilos CSS, márgenes |
| Contratos entre capas (API ↔ app, API ↔ cola) | Configuración trivial (`APP_NAME`) |
| Casos límite: vacío, cero, negativo, máximo, nulo | Librerías de terceros |
| Regresiones: cada bug corregido deja un test | La demo de la memoria (eso es UAT) |

Y una regla de oro de proporción: **un test de regresión por bug**. Si un bug llegó a producción, la suite tenía un agujero; el test que lo cubre es la garantía de que no vuelve.

## Las propiedades FIRST

Un test mal escrito es peor que ninguno, porque da falsa seguridad y cuesta mantener. La mnemotecnia **FIRST**:

| Letra | Propiedad | Significa | Antipatrón típico |
| :--- | :--- | :--- | :--- |
| **F** | *Fast* (rápido) | Milisegundos por test unitario | Test unitario que arranca Spring/Android completo |
| **I** | *Isolated* (aislado) | No depende del orden ni de otros tests | Un test que pasa solo si antes se ejecutó otro |
| **R** | *Repeatable* (repetible) | Mismo resultado siempre, sin red ni reloj real | `LocalDate.now()` sin congelar; llamada a una API real |
| **S** | *Self-validating* (autovalidable) | Falla o pasa solo, sin mirar la consola | `println(resultado)` y revisar a ojo |
| **T** | *Timely* (oportuno) | Escrito cerca del código, antes o a la vez | Tests escritos la víspera de la entrega |

### El test inestable (*flaky*)

Un test inestable (_flaky test_ en inglés) es una prueba automatizada que, sin que haya cambiado el código de la aplicación ni el propio test, a veces pasa (verde) y otras veces falla (rojo) al ejecutarse varias veces.

Son un problema grave porque destruyen la confianza en la suite de pruebas: si los desarrolladores asumen que un fallo es "otro falso positivo", pueden ignorar un error real que acaba llegando a producción.

Causas habituales y su solución:

| Causa | Síntoma | Solución |
| :--- | :--- | :--- |
| Dependencia del tiempo | Falla el último día del mes o a medianoche | Reloj inyectable + congelar la hora |
| Condiciones de carrera | Falla en CI (2 núcleos) y no en local (16) | Esperas explícitas, no `sleep` |
| Datos compartidos | Falla si se ejecuta en paralelo | Cada test crea sus datos (factorías) y limpia |
| Red real | Falla si el wifi del centro va mal | `MockWebServer`, contenedores, dobles |
| Orden de ejecución | Pasa solo en un orden | Aislamiento; nada de estado global |

> [!TIP]
> Una condición de carrera es un fallo de software que ocurre cuando el resultado de un programa depende del orden o la velocidad impredecible con la que se ejecutan dos o más hilos, procesos o tareas al mismo tiempo sobre un mismo recurso compartido.

## Cobertura: qué mide y qué no

La cobertura dice qué porcentaje del código se ejecutó durante los tests. Distingue:

- **Cobertura de línea**: ¿se ejecutó esta línea?
- **Cobertura de rama**: ¿se ejecutaron los dos lados de este `if`? (la útil)
- **Cobertura de camino**: combinaciones de ramas (muy grande combinatoriamente; no se persigue)

Por eso una cobertura alta es condición necesaria pero no suficiente, y por eso se persigue con un umbral razonable (70-80 % en las capas de negocio) en lugar del 100 %. La cobertura es un mapa de lo no probado: si un módulo de cálculo de facturación está al 12 %, ahí hay un agujero.

> [!TIP] Analogía: la cobertura es el mapa, no el viaje.
> Que el mapa esté completo no significa que hayas recorrido el terreno. Y al revés: puedes haber recorrido mucho terreno por el mismo camino. Usa la cobertura para decidir **dónde ir**, no para presumir de kilómetros.

### Mutación

El test de mutación comprueba lo contrario que la cobertura: introduce pequeños cambios en el código (un `<` por `<=`, un `+` por `-`) y verifica que algún test falla. Si el mutante sobrevive, tu test pasaba por casualidad.

## El trofeo del frontend

A diferencia de la clásica Pirámide de Pruebas (donde la base gigante son tests unitarios), el Trofeo se enfoca en el retorno de inversión (ROI): qué tipo de prueba te da la mayor confianza de que la app funciona para el usuario con el menor coste de mantenimiento. Su lema es: "Escribe tests. No demasiados. Principalmente de integración".

| Nivel en el trofeo | Herramienta en TaskFlow (DAW) | Qué prueba |
| :--- | :--- | :--- |
| E2E (pocos) | Playwright | Login → crear tarea → ver en el tablero |
| Integración de componente (muchos) | Vitest + Vue Test Utils / Testing Library | `TaskCard` emite `toggle` al pulsar; el formulario valida |
| Unitario (algunos) | Vitest | Formateo de fechas, *computed properties* |
| Estático (todos) | TypeScript + ESLint | Tipos y convenciones |

La idea de fondo, válida en cualquier stack: prueba el comportamiento que ve el usuario, no la estructura interna del componente.

---

### Actividad Práctica

**[Actividad Común] Clasifica y prioriza** (40 min, individual)

1. Elige **10 comportamientos** de tu proyecto (por ejemplo: «no se puede cerrar un sprint con tareas abiertas», «el login rechaza contraseñas de menos de 8 caracteres», «la lista se ordena por fecha»).
2. Para cada uno, rellena:

| # | Comportamiento | Nivel más barato que lo detecta | Doble necesario | Automatizable | Prioridad (Alta/Media/Baja) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | | | | | |

3. Detecta al menos un comportamiento que hoy no podrías comprobar porque depende de `now()` o de la red. Propón cómo inyectar esa dependencia.

**Criterio de éxito:** al menos 6 de los 10 comportamientos están en nivel unitario o de integración, y todos tienen una dependencia externa identificada (o «ninguna»).
