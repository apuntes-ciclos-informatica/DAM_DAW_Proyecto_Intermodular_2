# Consejos para el uso de Git


1. Usa Git (o cualquier control de versiones) siempre, aunque desarrolles en solitario

   Es la mejor forma de tener historial, poder deshacer cualquier desastre en 5 segundos, experimentar sin miedo y mover tu código entre máquinas. 

2. Haz commits pequeños y atómicos
    Un commit = una sola cosa lógica (arreglar un bug, añadir una función, actualizar un mensaje de error). Así el historial es legible.

3. Escribe mensajes de commit claros y **útiles**

4. Usa _Conventional Commits_ o algún tipo de nomenclatura que te permita añadir más semántica al _commit_.

    Primera línea < 50 caracteres (el “qué”)  _tipo-de-commit[scope]: descripcion_

    Cuerpo explicando el “por qué” cuando haga falta

    ```text
    feat[UI]: Botones de cancelar siempre a la derecha del de aceptar.
    No se seguían corectamente las indicaciones de la guía de estilo.
    ```

    Existen muchas convenciones, pero una de las más utilizadas es la que sigue Angular:

    | Prefijo  |  Se usa para... |
    | -------- | --------------- |
    | feat | Nueva funcionalidad de producto |
    | fix | Corrección de bugs |
    | docs | Cambios solo en documentación |
    | chore | Tareas de mantenimiento que no son código ni tests |
    | ci | Cambios en configuración de CI/CD  |
    | build | Cambios en el sistema de build (dependencias, webpack, etc.) |
    | refactor | Refactor de código sin cambiar comportamiento |
    | test | Se añaden test o se refactoriza uno existente |
    | perf | Mejora en el rendimiento |
    | style | Cambios en el formato del código (no afecta al funcionamiento ni al usuario)|


5. Nunca hagas _commit_ directamente en _main/master_
  
   Crea una rama para cada tarea o _bugfix_ (aunque sea solo para ti). Así _main_ siempre estará lo más limpio posible.

6. Usa ramas cortas y bórralas cuando termines. 
   
   Cuanto más cortas en el tiempo sean las ramas, menos probabilidad de colisiones y más sencillas de solucionar.

7. Usa _.gitignore_ desde el primer día.
   
   No subas nunca _node_modules, .env, bin/, obj/_, carpetas de IDE, etc.

8. Un _commit_ tiene que compilar. 

   No puedes subir _commmits_ que rompan el proceso de compilación del sistema. Para evitar este tipo de problemas es conveniente que preproceses el código antes de ser subido a través de herramientas como _linters_ y realices tests.

