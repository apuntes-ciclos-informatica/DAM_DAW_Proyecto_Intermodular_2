# 4. Curvas de Aprendizaje

La _curva de aprendizaje_ modela cómo evoluciona tu conocimiento (eje Y) con el tiempo invertido (eje X). No todas las tecnologías tienen la misma forma de curva, y esa forma importa cuando decides con un calendario fijo.

```mermaid
xychart-beta
    title "Curvas de aprendizaje típicas"
    x-axis "Tiempo invertido" [1, 10, 25, 50, 100]
    y-axis "Nivel de dominio (%)" 0 --> 100
    line "Suave (JS, Python)" [40, 60, 75, 85, 92]
    line "Media (Java, C#, Laravel)" [30, 55, 75, 90, 95]
    line "De pared (Rust, Haskell, K8s)" [10, 20, 35, 55, 80]
```

## Los tres perfiles

*   **Curva suave** (productivo enseguida, techo más bajo): ej. JavaScript básico o Python. Se llega a ser útil el primer día, pero llegar a ser experto requiere años (la parte fina del último 10&nbsp; %).
*   **Curva «de pared»** (difícil al principio, payoff enorme después): ej. **Rust, Haskell, Kubernetes, arquitectura limpia**. Al principio, cada hora es frustrante, pero una vez superada la pared, productividad a largo plazo es muy alta.
*   **Curva «S» (estándar)**: al principio cuesta, luego mejoras rápido (zona de «muerte del valle»), y al final llega a la meseta de dominio. Es la forma real de aprender casi todo.

##  Cómo influyen en la elección de herramientas

| Curva | Cuándo elegirla | Cuándo evitarla |
| :--- | :--- | :--- |
| **Suave (JS, Python, PHP)** | Plazos cortos, prototipos, equipos junior, proyectos intermodulares | Sistemas de altísima concurrencia, sistema operativo |
| **Pared (Rust, K8s, arquitecturas complejas)** | Proyectos de larga vida, requisitos de rendimiento/léxico extremos | Plazos de 3 meses (como PIM2), equipo sin experiencia previa |
| **S (Framework completo, e.g. Laravel o Spring)** | Proyectos de 4-6 meses con tutoría y comunidad activa | «Tengo 2 semanas»: no da tiempo a superar el valle |

> [!TIP] Analogía: El Camión vs. La Bicicleta. 
> Aprender un framework completo es como aprender a **conducir un camión**: inicialmente es pesado, con herramientas (ORM, rutas, migraciones) que no entiendes, pero cuando lo dominas, transportas lo que sea con eficacia. Aprender un *framework micro* (Express, Flask) es como uma bicicleta: en 10 minutos ya te mueves, pero cuando el proyecto crece, empezarán a pedirte _camión_ (estructuras que el micro no impone) y tendrás que improvisarlas tú mismo, mal.