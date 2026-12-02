# 5. Lenguajes de programación

Una de las preguntas más habituales a la hora de empezar un proyecto de desarrollo es la elección del lenguaje de programación, la herramienta principal. En ciertas ocasiones dicha elección viene dada por razones externas, por ejemplo el soporte de código legacy, y, en ese caso, las opciones de cambio son muy limitadas por no decir casi nulas (los costes se dispararían). Pero ante un proyecto nuevo, la elección del lenguaje se convierte en una pieza angular de todo. Bien es cierto que, en muchos de los sistemas actuales encabezados principalmente por arquitecturas de microservicios, la elección se diluye: muchos servicios, cada uno son sus (limitadas) responsabilidades y sus características hacen que se puedan afinar más.

## El tipo de proyecto

Cada plataforma tiene estándares casi obligatorios:

 * Web (Frontend): No hay debate, necesitas JavaScript o TypeScript (que es JavaScript con control de errores de tipos, muy recomendable para proyectos serios).
 * Web (Backend / Servidores): Tienes mucha libertad. Node.js (JS/TS) si quieres usar el mismo lenguaje en toda la web; Python (Django/FastAPI) para desarrollo rápido; Go o Java/C# si buscas alto rendimiento y estructura empresarial.
 * Apps Móviles: Si buscas máximo rendimiento nativo, Swift (iOS) y Kotlin (Android). Si quieres hacer una sola app para ambos sistemas y ahorrar tiempo, Dart (con Flutter), TypeScript (con React Native) o Kotlin Multiplataform.
 * Inteligencia Artificial, Datos y Scripts: Python es el rey indiscutible gracias a su ecosistema de librerías (PyTorch, Pandas, TensorFlow).
 * Videojuegos y Sistemas de alto rendimiento: C# (para Unity o Godot), C++ (para Unreal Engine o sistemas embebidos) o Rust (si necesitas seguridad de memoria y máxima velocidad).
 
## Tu curva de aprendizaje y la del equipo

* Prioriza lo que ya sabes: Si ya dominas un lenguaje que sirve para tu objetivo, úsalo. Aprender un lenguaje nuevo mientras intentas sacar adelante un proyecto suele terminar en abandono.

* Contratación futura: Si el proyecto es una empresa que va a crecer, elige lenguajes populares (JavaScript, Python, Java, C#). Te será mucho más fácil y económico encontrar programadores en el futuro que si eliges algo muy de nicho (como Haskell o Elixir).

## El ecosistema de librerías y frameworks

No querrás programar todo desde cero (autenticación de usuarios, pagos, conexión a bases de datos).
Revisa qué herramientas ya existen hechas para tu problema. 

Por ejemplo, si vas a hacer una tienda online rápida, usar PHP (con Laravel) o Ruby (con Ruby on Rails) te da soluciones listas para usar en días, mientras que en C tardarías meses.

## Rendimiento vs. Velocidad de desarrollo
Existe un equilibrio constante entre qué tan rápido se ejecuta el código y qué tan rápido lo escribes tú:


| Prioridad | Lenguajes recomendados | Cuándo elegirlos | 
| --------- | ---------------------- | ---------------- |
| Velocidad de desarrollo | Python, JavaScript/TS, Ruby, PHP | Estás creando un MVP (Producto Mínimo Viable), una startup o un prototipo y necesitas validar la idea rápido. |
| Velocidad de ejecución | C++, Rust, Go, C#, Java | Vas a procesar millones de datos por segundo, hacer streaming en tiempo real o tienes servidores muy limitados. |

## Mantenibilidad a largo plazo

* Tipado dinámico (Python, JS): Son muy flexibles y rápidos para empezar, pero cuando el código crece mucho, es fácil cometer errores tontos que rompen el programa en producción.

* Tipado estático (TypeScript, Java, C#, Go, Rust): Te obligan a ser más estricto al escribir código, lo que hace el inicio un poco más lento, pero evita miles de errores cuando el proyecto tiene cientos de archivos.