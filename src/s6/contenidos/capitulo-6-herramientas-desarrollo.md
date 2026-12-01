# 6. Herramientas de desarrollo

## El entorno de trabajo

Hay una categoría de decisiones que apenas aparecen en la memoria técnica pero que se pagan cada hora: el entorno de trabajo — el IDE, el control de versiones, la terminal y la gestión del proyecto. A diferencia del SGBD, sustituirlas no desmonta la aplicación; el coste es mediano pero constante: son las herramientas con las que pasarás 400 de las 500 horas del PI.

> [!TIP] Analogía: el banco de trabajo del taller. 
> Elegir IDE es como elegir el banco de trabajo del taller: el proyecto no vive dentro de la mesa, pero una mesa mala te cuesta un gesto torpe cada veinte segundos. Y como el banco se compra al principio — los atajos, los plugins y el asistente de la IA se ajustan a ti — conviene decidirlo conscientemente y por escrito, igual que cualquier otro eje.

| Área | Alternativas típicas | Licencia / coste | Criterio rápido |
| :--- | :--- | :--- | :--- |
| **Editor / IDE** | VS Code · IntelliJ/Android Studio · Cursor | VS Code: MIT (el núcleo; el Marketplace tiene sus condiciones) · IntelliJ CE y Android Studio: Apache-2.0 · JetBrains completa de pago (gratis para estudiantes) | el que exige tu ciclo: **Android Studio** en DAM, **VS Code** en DAW y ASIR |
| **Control de versiones** | Git + GitHub / GitLab | Git: **GPL-2.0** (local, siempre tuyo) · hosting: SaaS con plan gratuito ([GitHub Student Developer Pack](https://education.github.com/pack)) | obligatorio: sin repositorio, no hay PI (ni ADR) |
| **Terminal / entorno** | Linux · WSL2 · Git Bash | libres | para ASIR es parte del servicio, no una preferencia |
| **Gestión del proyecto** | Trello · GitHub Projects · Notion | freemium / gratuito | y hay un caso especial: puede **ser el propio producto** |


::: details La regla de oro: gratis ≠ libre, y gratuito ≠ para siempre

*   VS Code es MIT su núcleo: las extensiones oficiales y el Marketplace funcionan bajo condiciones de uso propias (y Copilot es una suscripción aparte).
*   GitHub es *gratuito*, no *libre*: es un contrato de servicio (condiciones de privacidad, cuotas de minutos de CI). El servicio gratuito cambió las condiciones más de una vez en la historia de la plataforma.
*   Una herramienta gratuita en fase *preview* puede cambiar sus condiciones el día que aterrice como producto definitivo: no la conviertas en el pilar de tu memoria sin mirarlo dos veces.

:::
