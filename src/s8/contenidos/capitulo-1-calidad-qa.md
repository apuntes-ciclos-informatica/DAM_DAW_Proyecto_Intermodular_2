# Calidad y QA

## La importancia de la calidad

Un proyecto se puede entregar con todas las funcionalidades de la lista y, aun así, ser un mal proyecto: la app se cae al girar el móvil, el total de la factura no cuadra por un céntimo, el botón de guardar aparece deshabilitado en Safari o el usuario no encuentra cómo crear una tarea. Nada de eso está «en los requisitos», y todo eso es calidad.

En las sesiones previas se definio el **Definition of Done** y los criterios de aceptación. En ésta y las siguientes son las partes que convierten esas dos cosas en algo comprobable. Sin pruebas, la DoD es una declaración de intenciones.

> [!TIP] Analogía: la calidad es la fontanería del edificio.
> El código es la estructura: se ve, se enseña en la memoria y en la demo. La calidad es la fontanería: no se ve, no se presume de ella, pero el día que falla nadie habla de otra cosa. Y como la fontanería, es mucho más barata si se piensa al echar el hormigón que si se rompe la pared después.

## Definición de calidad

Dos definiciones conviven y las dos te sirven:

- Calidad como cumplimiento: el producto hace lo que dice el contrato (requisitos funcionales) y con la calidad esperada (requisitos no funcionales).
- Calidad como valor para el usuario: el producto resuelve el problema real, con un esfuerzo razonable, y no genera nuevos problemas.

La norma **ISO/IEC 25010 k8** resume la segunda en ocho características. De hecho es habitual tomarla como referencia para justificar las decisiones de prueba:

| Característica | Pregunta que responde | Ejemplo en TaskFlow |
| :--- | :--- | :--- |
| **Adecuación funcional** | ¿Hace lo que debe, y bien? | Marcar una tarea como hecha la saca del tablero «pendientes» |
| **Eficiencia de desempeño** | ¿Va rápido y consume lo razonable? | El tablero con 500 tareas carga en < 1 s |
| **Compatibilidad** | ¿Convive con otros sistemas? | Exportación a CSV/JSON; API consumida por la app móvil |
| **Usabilidad** | ¿Se aprende y se usa sin manual? | Crear una tarea en menos de 3 clics y sin errores |
| **Fiabilidad** | ¿Aguanta fallos y se recupera? | Sin red, la app sigue mostrando las tareas (offline-first) |
| **Seguridad** | ¿Protege datos y accesos? | Un miembro de otro equipo no puede leer mis tareas (403) |
| **Mantenibilidad** | ¿Se puede cambiar sin miedo? | Suite de tests que detecta regresiones en 2 min |
| **Portabilidad** | ¿Funciona en otro entorno? | Misma imagen en staging y producción; Android 8 → 15 |

## Error, defecto y fallo: tres palabras que no son sinónimos

Es el vocabulario que se pregunta en las entrevistas y el que distingue un informe de QA serio de un _no me va_.

| Término | Qué es | Dónde vive | Ejemplo TaskFlow |
| :--- | :--- | :--- | :--- |
| **Error** (*mistake*) | La equivocación humana | En la cabeza de quien programa | «El cierre de sprint es a medianoche UTC, seguro que da igual» |
| **Defecto** (*bug/fault*) | La imperfección introducida en el artefacto | En el código, el diseño, la BD, la configuración | `fechaCierre = fechaInicio + 14 días` sin zona horaria |
| **Fallo** (*failure*) | El síntoma observable: el sistema se comporta mal | En ejecución, delante del usuario | Un lunes a las 00:30, una tarea nueva aparece en el sprint anterior |

La cadena es **error → defecto → fallo**, y no siempre se completa: un defecto puede no llegar a fallar nunca (el caso que nadie ejecuta). Eso explica por qué un proyecto con «cero incidencias» puede estar lleno de defectos.

En el informe de un fallo, separa siempre:

1. **Síntoma**: qué ves (mensaje, pantalla, valor).
2. **Reproducción**: pasos mínimos, entorno, datos.
3. **Causa raíz**: el defecto (cuando la conozcas).
4. **Impacto**: a quién afecta y con qué gravedad.

## QA, QC y testing

Se usan como sinónimos y no lo son. La diferencia es *cuándo* y *sobre qué* actúas:

| Disciplina | Enfoque | Pregunta | Ejemplo en TaskFlow |
| :--- | :--- | :--- | :--- |
| **QA** (Aseguramiento de la Calidad) | **Prevención**, sobre el **proceso**. Establece estándares, revisiones y reglas de trabajo para evitar que aparezcan fallos. | ¿Cómo evitamos que el defecto exista? | Revisión de PR obligatoria, criterios de aceptación antes de programar, linters en CI |
| **QC** (Control de Calidad) | **Detección**, sobre el **producto**. Verifica que el entregable cumpla los requisitos y detecta defectos antes de publicarlo | ¿El producto cumple lo definido? | Ejecutar la suite de tests y la checklist manual antes de la entrega |
| **Testing** | Actividad práctica dentro de QC. Consiste en ejecutar un sistema o función y comparar su resultado real con el esperado para hallar errores. | ¿Qué pasa si lo uso así? | Probar el registro con un correo de 300 caracteres |

Traducido a tu día a día: QA es todo lo que haces para no tener que depurar, y el testing es la red que atrapa lo que se te escape. Si tu proyecto solo tiene testing, tienes control de calidad; si además revisas requisitos y código, ti enes aseguramiento.

## Verificación y validación

Dos preguntas distintas que se confunden sin parar:

- **Verificación** — *¿estamos construyendo bien el producto?* Comprueba el cumplimiento de la especificación (criterios de aceptación, reglas de negocio, API definida).
- **Validación** — *¿estamos construyendo el producto correcto?* Comprueba que resuelve el problema del usuario (test de usuario, UAT, demo con el cliente).

Un formulario puede validar perfectamente todos sus campos y ser un formulario que nadie quiere usar. Ahí falla la validación, no la verificación. 

## El coste del defecto crece con el tiempo

Un defecto detectado en la fase de requisitos cuesta una conversación. En producción cuesta una conversación, un parche, un despliegue de emergencia, datos corruptos, confianza perdida.

| Fase en que se detecta | Coste relativo | Qué implica en TaskFlow |
| :--- | :--- | :--- |
| Requisitos / criterios de aceptación | **1×** | Reescribir un criterio ambiguo («una tarea vence el viernes» → ¿qué hora? ¿qué zona?) |
| Diseño | **5×** | Cambiar el modelo de datos antes de tener datos |
| Programación | **10×** | Corregir la función y añadir el test que faltaba |
| Testing / integración | **20×** | Depurar entre capas, arreglar el contrato de la API, romper tests de otros |
| Producción | **100×** | Hotfix, migración de datos, comunicado, pérdida de usuarios |

Conclusión: la lección es que escribir el caso límite antes del código es más barato que descubrirlo en la demo. 

## Qué NO es calidad

- **Cobertura del 100 %**: se puede cubrir cada línea y no comprobar nada.
- **Cero incidencias abiertas**: muchas se cierran como «no reproducible», que es la papelera elegante.
- **Que pase el CI**: el CI solo sabe lo que le has pedido comprobar.
- **Que lo diga la IA**: el agente no asume responsabilidad; la firma de la entrega es tuya.
- **Estética**: una interfaz bonita con datos incorrectos es un problema más caro, porque se cree.

## La calidad en el Proyecto Intermodular

No hace falta montar un departamento de QA. Hace falta que cada entrega tenga **evidencia** de que se comprobó. Mínimo viable para el PI:

1. **Criterios de aceptación** (sesión 3) escritos como comportamientos comprobables.
2. **Un test automatizado por regla de negocio crítica** (no por archivo, por regla).
3. **Una checklist manual** de lo que no se automatiza (instalación limpia, permisos del sistema, correo real).
4. **Un registro de defectos** con severidad y estado (una hoja de cálculo basta).
5. **Un apartado de calidad en la memoria**: qué probaste, con qué, qué encontraste y qué quedó fuera.

> [!TIP] Analogía: la ITV del proyecto.
> La suite de tests es la ITV: no arregla el coche, pero te dice si puede circular. Y nadie presenta el coche a la ITV con el motor desmontado: primero compilas, luego pruebas, luego entregas. El orden importa.


---

### Actividad Práctica

**[Actividad Común] Auditoría de calidad de TaskFlow** (30 min, en parejas)

1. Elegid **tres funcionalidades** de vuestro proyecto (ej.: registro, creación de tareas, cierre de sprint).
2. Para cada una, rellenad esta tabla:

| Funcionalidad | Criterio de aceptación | Característica ISO 25010 en riesgo | Cómo lo comprobaría | Automatizable (S/N) |
| :--- | :--- | :--- | :--- | :--- |
| | | | | |

3. Marcad con una ✗ los criterios que **no** sean comprobables tal y como están escritos («funciona bien», «es rápido», «es intuitivo») y reescribidlos en términos medibles.

**Criterio de éxito:** ningún criterio de la tabla contiene las palabras «bien», «correctamente», «rápido» o «fácil» sin una medida al lado.
