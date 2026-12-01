# Sesión 7: Diseño UX/UI vs. Monitorización y Observabilidad

**Objetivo:** Aprender a diseñar la experiencia del usuario final o la "experiencia" del administrador de sistemas.

**Tipo de Sesión:** Teórica.

**Ciclos:** DAM, DAW (UX/UI) / ASIR (Observabilidad).

---

## Para DAM/DAW: Diseño de Experiencia de Usuario (UX) e Interfaz de Usuario (UI)

El éxito de una aplicación no solo depende de su funcionalidad, sino de lo fácil y agradable que sea de usar.

### ¿Qué es UX y UI?

-   **UX (User Experience - Experiencia de Usuario):** Es el proceso de diseñar un producto que sea útil, fácil de usar y agradable de interactuar. Se centra en el "porqué", el "qué" y el "cómo" del uso del producto. Se pregunta: ¿Es esto lógico? ¿Se siente fácil?
-   **UI (User Interface - Interfaz de Usuario):** Es la parte visual del producto, el "look and feel". Incluye los botones, los colores, las fuentes y la disposición de los elementos. Es el puente que nos permite interactuar con el producto.

**La diferencia clave:** UX es el viaje y la sensación; UI es el mapa y los letreros que te guían en ese viaje.

### Proceso de Diseño

1.  **Investigación:** Entender a los usuarios y sus necesidades.
2.  **Wireframe:** Un boceto de baja fidelidad, como un plano. Se centra en la estructura y la disposición de los elementos, sin colores ni estilos.
3.  **Mockup:** Un diseño de alta fidelidad que muestra cómo se verá la interfaz. Incluye colores, tipografías e imágenes. Es estático.
4.  **Prototipo:** Una simulación interactiva del producto final. Permite a los usuarios hacer clic en los botones y navegar entre pantallas.

### Herramientas

-   **Figma:** La herramienta líder en la industria para el diseño de interfaces y prototipado. Es colaborativa y basada en la web.
-   **Balsamiq:** Una herramienta popular para crear wireframes de baja fidelidad de forma rápida.

---

## Alternativa para ASIR: Monitorización y Observabilidad

Para un administrador de sistemas, la "experiencia de usuario" es la capacidad de entender qué está pasando dentro de un sistema en cualquier momento.

### Monitorización vs. Observabilidad

-   **Monitorización:** Es el proceso de recolectar y analizar datos para observar el comportamiento de un sistema a lo largo del tiempo. Se basa en *preguntas conocidas*. Por ejemplo: "¿Cuál es el uso de CPU de mi servidor?". Es **reactiva**.
-   **Observabilidad:** Es la capacidad de *inferir* el estado interno de un sistema a partir de los datos que genera. Permite hacer *preguntas nuevas y desconocidas* para entender por qué algo está fallando. Es **proactiva**.

### Los 3 Pilares de la Observabilidad

1.  **Logs (Registros):** Son registros de eventos inmutables y con marca de tiempo. Son útiles para depurar y entender el comportamiento de un sistema a nivel granular. (Ej: "Usuario X ha iniciado sesión a las 10:05 AM").
2.  **Métricas:** Son valores numéricos medidos a lo largo del tiempo. Son ideales para crear dashboards y alertas. (Ej: uso de CPU, latencia de red, número de errores por minuto).
3.  **Trazas (Traces):** Muestran el viaje completo de una solicitud a través de los diferentes servicios de un sistema distribuido. Son esenciales para depurar problemas de rendimiento en microservicios.

### Herramientas del Ecosistema

-   **Prometheus:** Una base de datos de series temporales y un sistema de monitorización de código abierto. Es el estándar de facto para la recolección de métricas.
-   **Grafana:** Una plataforma de visualización de código abierto que permite crear dashboards impresionantes a partir de diferentes fuentes de datos (como Prometheus).
-   **ELK Stack (Elasticsearch, Logstash, Kibana):** Una solución popular para la ingesta, almacenamiento y visualización de logs.

---

### Actividades Prácticas

-   **[Actividad para DAM/DAW]** Crear en Figma el wireframe y mockup de la pantalla principal de su aplicación.
-   **[Actividad para ASIR]** Diseñar en Draw.io un dashboard de Grafana para su proyecto, especificando qué métricas clave (CPU, memoria, latencia de red) se visualizarían y qué alertas se configurarían.
