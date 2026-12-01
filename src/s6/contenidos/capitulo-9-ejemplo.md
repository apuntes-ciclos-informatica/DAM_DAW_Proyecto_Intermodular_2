# Ejemplos 

## DAM

En Desarrollo de Aplicaciones Multiplataforma el proyecto típico es una app móvil (Android con Kotlin/Java, a veces de escritorio) que resuelve un problema concreto y delimitado: gestionar un inventario, registrar turnos, apuntar horas.

| Caso típico | Problema de fondo | SGBD recomendado | Curva dominante |
| :--- | :--- | :--- | :--- |
| **Inventario de pequeño comercio** | Stock, mínimos y avisos | **SQLite embebido** (offline-first) | Suave |
| **App de citas/turnos** (clínica, taller, peluquería) | Reservas, servicios, horarios | **PostgreSQL** (servidor) + SQLite local (caché) | Media |
| **Gestor de la FE** (horas, tareas, firma del tutor) | Usuarios, estados, informes agregados | **PostgreSQL** | Media |

**El patrón común:** la app movil es *offline-first* (una SQLite local con Room) y, si hay servidor, es una *API REST ligera* con PostgreSQL detrás. No hay «una BD para todo»: la parte móvil lleva su copia y la parte servidor es la fuente de verdad.

> [!TIP] Analogía: la app movil es como un cuaderno
> El móvil es un cuadernoque el alumno lleva siempre encima (SQLite local: funciona sin red) y el servidor es la **biblioteca central** (PostgreSQL) a la que sincronizas al acabar la clase. Copiar notas dos veces es un poco incómodo (denormalización), pero nunca perder el trabajo por falta de cobertura vale el precio.

**Decisiones asociadas al proyecto de DAM:**

*   **Licencias**: el framework Android es *Apache-2.0* y Compose/Jetpack *MIT*; Retrofit (*Apache-2.0*) para la API: sin problema. Cuidado con los SDK **propietarios de uso** (Firebase, Play Billing, Google Maps, SDK de pagos): no es libre vs. no-libre, son términos comerciales que limitan cómo y dónde te valen.
*   **Curvas**: Compose es media; Room, suave; si el PI incluye servidor, Laravel/FastAPI vuelven a caer en media.

> [!TIP] TaskFlow visto desde DAM
> La app de TaskFlow es el caso «citas/turnos» con extra de dificultad: *offline-first* (Room como copia local), sync en segundo plano (WorkManager) y notificaciones push. Las decisiones salen idénticas: Compose + Room, PoC de sincronización aparte y revisada la letra pequeña si toca un SDK comercial como Firebase.

---

## DAW

Por su parte, en DAW el proyecto típico es una plataforma web con roles: algo que se consulta y se gestiona desde el navegador, con base de datos central y panel administrativo.

| Caso típico | Problema de fondo | SGBD recomendado | Curva dominante |
| :--- | :--- | :--- | :--- |
| **Reservas online** (pistas deportivas, cita previa) | Disponibilidad, dobles reservas, pagos | **PostgreSQL** + Redis (caché) | Media (Laravel) |
| **Gestión de club deportivo / asociación** (socios, cuotas, préstamos) | Relaciones profundas, facturación, estados | **PostgreSQL** | Media (Laravel/Spring) |
| **Tienda / catálogo con panel admin** | Productos, pedidos, stock | **PostgreSQL** (o MongoDB si el catálogo muta a diario) | Suave/Media (Vue + Express) |
| **Portal de incidencias de un instituto** (tickets) | Flujo de estados, técnicos, notificaciones | **PostgreSQL** | Suave/Media |

**El patrón común:** aquí el SGBD casi sale gratis (**PostgreSQL**, y Redis delante si hay tráfico real). La decisión que de verdad costó fue **integrar pagos y notificaciones sin romper nada**; por eso la PoC de pagos se hace aparte, como prototipo desechable.

> [!TIP] Analogía: el mostrador digital
> El **front** (Vue/React) es el mostrador que se rediseña cada temporada; el **PostgreSQL** es la caja fuerte que no se cambia nunca. Al PI de DAW le llega grande aprender a separarlas: lo que se elige al principio no es el framework bonito, es si el mostrador vende (transacciones) y la caja aguanta (integridad, copias).

**Decisiones asociadas al proyecto de DAW:**

*   **Licencias**: el stack web habitual es MIT/Apache (Laravel, Vue, React, Express, Tailwind, PostgreSQL, Redis): sin drama. El riesgo entra por **librerías auxiliares** (PDFs tipo iText *AGPL* u OpenPDF *LGPL/MPL*) y por plantillas comerciales (ThemeForest: una licencia = un proyecto final).
*   **Curvas**: Laravel entra en «S» (4-6 meses con tutoría); Vue/React y Blade son suaves; si el equipo solo domina Express, un micro-framework también resuelve un CRUD pequeño.

> [!TIP] TaskFlow visto desde DAW
> La API de TaskFlow (usuarios, sprints, notificaciones y pagos) es el caso «portal + panel admin»: PostgreSQL + Redis, PoC de la pasarela de pagos aparte y cuidado con las librerías de facturas en PDF (recuerda: iText es AGPL; OpenPDF o dompdf, no). Y si TaskFlow creciera hacia red social, la consulta «tareas del equipo de mi equipo» sería nativa de grafo — pero mientras las relaciones sigan siendo profundas y predecibles (usuario ↔ sprint ↔ tarea), PostgreSQL basta.