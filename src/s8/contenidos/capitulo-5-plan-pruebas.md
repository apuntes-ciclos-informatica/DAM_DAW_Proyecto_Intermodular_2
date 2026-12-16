# Plan de pruebas

El plan de pruebas es el documento o guía que define cómo se va a validar un producto, sistema o versión antes de lanzarlo: qué se prueba y qué no, con qué enfoque, qué recursos y entornos se usan, quién participa y cuándo se da por buena la calidad. En desarrollo de software (QA), funciona como hoja de ruta para tomar decisiones antes de que aprieten las prisas

## El plan de pruebas

Un plan de pruebas no es un documento de 40 páginas: es el contrato de calidad del proyecto. 

| Apartado | Qué contiene | Ejemplo |
| :--- | :--- | :--- |
| **1. Alcance** | Qué entra y qué no | «Funcionalidades del MVP: registro, equipos, tareas, sprints, notificaciones. Fuera: pagos, app iOS» |
| **2. Objetivos** | Qué riesgo se quiere cubrir | «Garantizar que ningún usuario accede a datos de otro equipo» |
| **3. Estrategia por niveles** | Pirámide concreta | «Unitarios de dominio, feature tests de API, 8 E2E, UAT con 5 personas» |
| **4. Entornos** | Dónde se prueba | Local (Docker), CI (SQLite/Postgres efímero), staging |
| **5. Datos de prueba** | Cómo se generan | Factorías + seeder `DemoSeeder` con 3 equipos y 50 tareas |
| **6. Herramientas** | Con qué | Pest, Vitest, Playwright, k6, axe |
| **7. Criterios de entrada** | Cuándo se puede empezar a probar | «Compila, migraciones aplican, seed funciona» |
| **8. Criterios de salida** | Cuándo se considera probado | «0 defectos críticos/altos abiertos, suite verde, cobertura ≥ 70 % en dominio» |
| **9. Riesgos y cronograma** | Qué puede fallar y cuándo se prueba | Matriz de abajo; pruebas antes de cada hito |

## Matriz de riesgos: probar primero lo que duele

No todo se prueba con la misma intensidad. Se prioriza por probabilidad × impacto:

| Riesgo | Probabilidad | Impacto | Nivel | Qué hago |
| :--- | :--- | :--- | :--- | :--- |
| Un usuario ve tareas de otro equipo | Media | **Crítico** | 🔴 Alto | Test de permisos en cada endpoint + revisión manual con dos cuentas |
| Doble reserva / doble cierre de sprint | Media | Alto | 🔴 Alto | Test de integración con bloqueo transaccional |
| Pérdida de datos offline al sincronizar | Media | **Crítico** | 🔴 Alto | Tests de `Repository` + prueba manual en modo avión |
| El tablero va lento con 500 tareas | Alta | Medio | 🟡 Medio | k6 + medición en staging |
| Formato de fecha distinto según zona | Baja | Medio | 🟡 Medio | Reloj congelado + casos con dos zonas |
| El botón de «archivar» no cambia de color | Alta | Bajo | 🟢 Bajo | Revisión visual, sin test automatizado |
| Compatibilidad Safari 15 | Baja | Bajo | 🟢 Bajo | Prueba manual final |

Que hacer: lo rojo se automatiza y se revisa a mano; lo verde se mira una vez y se anota como limitación.

## Técnicas de diseño de casos

Escribir «prueba que el login funciona» no es diseñar casos. Estas cuatro técnicas cubren casi todo:

### 1. Particiones de equivalencia

Divide las entradas en grupos que se comportan igual; prueba un representante por grupo.

| Campo | Clases válidas | Clases inválidas |
| :--- | :--- | :--- |
| Título de tarea (1-120 caracteres) | 1-120 caracteres | vacío, > 120, solo espacios |
| Prioridad | baja, media, alta | `null`, `"urgente"`, `0` |

### 2. Valores límite

Los bugs viven en las fronteras. Prueba justo en el borde y a ambos lados: 0, 1, 119, 120, 121.

### 3. Tabla de decisión

Para reglas con varias condiciones (permisos, descuentos, estados):

| Es owner | Es miembro | Tarea archivada | Resultado |
| :--- | :--- | :--- | :--- |
| Sí | Sí | No | Puede editar |
| Sí | Sí | Sí | Solo lectura |
| No | Sí | No | Puede cambiar estado |
| No | No | — | 403 |

### 4. Transición de estados

Dibuja la máquina de estados y prueba las transiciones prohibidas, que es donde están los bugs:

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> in_progress
    in_progress --> done
    done --> archived
    pending --> archived: ❌ no permitido
    done --> in_progress: reabrir
```

Casos: `pending→in_progress` ✅, `done→archived` ✅, `pending→archived` ⛔ debe fallar, `archived→*` ⛔ debe fallar.

## Plantilla de caso de prueba

Un caso de prueba se escribe una vez y se ejecuta mil. Formato mínimo:

| Campo | Ejemplo |
| :--- | :--- |
| **ID** | TC-012 |
| **Título** | No se cierra un sprint con tareas en curso |
| **Precondición** | Sprint #12 con 1 tarea en `in_progress`; usuario owner |
| **Datos** | `ana@taskflow.dev` / `Sprint 12` |
| **Pasos** | 1. Login. 2. Ir al sprint. 3. Pulsar «Cerrar sprint». 4. Confirmar |
| **Resultado esperado** | Error «Hay 1 tarea sin terminar». El sprint sigue abierto. La tarea conserva su estado |
| **Resultado obtenido** | ⬜ Pendiente |
| **Nivel** | Integración (automatizado: `CloseSprintTest`) |
| **Evidencia** | Captura / línea de log / salida del test |


## Registro de defectos

Un bug mal reportado cuesta el doble: el desarrollador tiene que reproducirlo antes de arreglarlo. En sitios com GitHub Issues hay plantillas:

```markdown
## Descripción
Al cerrar un sprint con una tarea archivada, el contador dice que queda 1 tarea abierta.

## Pasos para reproducir
1. Login como ana@taskflow.dev
2. Crear tarea "Demo" en Sprint 12
3. Archivar la tarea
4. Pulsar "Cerrar sprint"

## Esperado
Se cierra el sprint y el contador desaparece.

## Obtenido
Mensaje "Hay 1 tarea sin terminar". El sprint no se cierra.

## Entorno
staging · Chrome 131 · API commit 9f2c1a · Android 14 (app 1.3.0)

## Evidencia
![captura](...)
`GET /api/sprints/12` → {"open_tasks":1}   # debería ser 0

## Severidad / Prioridad
Severidad: Alta (bloquea cierre de sprint) · Prioridad: Alta (afecta al flujo principal)

## Notas
Sospecha: la consulta cuenta `archived` como abierta. Reproducido 3/3 veces.
```

> [!TIP]
> Severidad y prioridad no son lo mismo
>| | Significado | Ejemplo |
> | :--- | :--- | :--- |
> | **Severidad** | Cuánto daño hace técnicamente | Caída de la API = crítica |
> | **Prioridad** | Cuánto urge arreglarlo | Un logo mal en la demo = baja severidad, alta prioridad |

## Test de usuario (UAT)

Aquí no se comprueba si el código funciona, sino si la persona puede hacer su trabajo. Y se hace con personas, no con el equipo.

### Cómo montarlo

1. 5 participantes sin conocimiento del proyecto.
2. 3-5 tareas redactadas como objetivos, no como instrucciones:
   - ✅ «Crea una tarea para revisar el PR de pagos y asígnala a tu compañera.»
   - ❌ «Pulsa el botón “+”, rellena el campo título y pulsa “Guardar”.»
3. Protocolo de pensamiento en voz alta: la persona dice lo que piensa mientras lo hace. !Tú no ayudas; apuntas¡
4. Métricas por tarea:

| Métrica | Qué mide | Objetivo razonable |
| :--- | :--- | :--- |
| Éxito | ¿La completó sin ayuda? | ≥ 80 % |
| Tiempo | Segundos hasta completarla | < 60 s en tareas simples |
| Errores | Pasos en falso, clics equivocados | ≤ 1 por tarea |
| Satisfacción | Pregunta 1-5 al terminar | ≥ 4 |

5. **Registro de observaciones**: cita literal, no interpretación. «No sé dónde está lo de cerrar» vale más que «la usabilidad es mejorable».
6. **Cierre**: 3 mejoras priorizadas por impacto/esfuerzo (la matriz de la sesión 5 sirve).

> [!TIP] Analogía: el test de usuario es la prueba de conducción.
> El E2E comprueba que el coche arranca y que los pedales responden. El test de usuario comprueba si una persona que no ha visto el coche sabe salir del garaje. Puedes tener un coche perfecto técnicamente y un salpicadero que nadie entiende.