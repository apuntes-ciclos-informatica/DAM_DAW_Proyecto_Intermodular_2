# Estrategias de ramificación

Las estrategias de ramificación son un conjunto de reglas, convenciones y prácticas que definen cómo se deben crear, nombrar, gestionar y fusionar las ramas de un repositorio Git.

Son cruciales para proyectos colaborativos, ya que organizan el trabajo de múltiples desarrolladores simultáneamente y aseguran que el código base (la rama principal) se mantenga estable y desplegable en todo momento.

  > Una buena estrategia de ramificación no es solo una convención técnica; es un acuerdo de equipo que reduce la confusión, minimiza los conflictos y garantiza la calidad del producto final.

El flujo de trabajo de un proyecto siempre debe distinguir claramente entre tres estados principales del código:

* _Producción (Production)_: El código que está en vivo y siendo usado por los usuarios.

* _Desarrollo (Development)_: El código que contiene las últimas características (features) estables y probadas, pero que aún no ha sido liberado.

* _Trabajo en curso (Work In Progress)_: Las features o correcciones (fixes) que se están desarrollando actualmente.

## Tipos de estrategias y ramas clave

Existen dos modelos principales, cada uno con sus propias ramas y reglas. La elección depende de la frecuencia de despliegue y el tamaño del equipo.

### Git Flow (Flujo de Largo Ciclo)

Es un modelo complejo y robusto, ideal para proyectos con ciclos de release definidos y largos (por ejemplo cada mes o trimestre), o software que se despliega en entornos locales. Es complejo de escalar, luego está más pensando para equipos pequeños o medianos.

Al ser las ramas de larga duración, el riesgo a conflictos es alto, pero, por contra, la estructura es muy clara, adecuada para proyectos grandes con ciclos de lanzamiento planificados (ej. versiones trimestrales) o requisitos de cumplimiento rigurosos. Además permite que varios equipos trabajen en paralelo en diferentes versiones muy aisalados unos de otros.

| Tipo de Rama	| Rol y propósito	| Nomenclatura |
| ------------- | --------------- | ------------ |
| Producción	  | Contiene el código históricamente estable que está en producción. Solo acepta merges de release y hotfix. |	_main_ o _master_ |
| Desarrollo	  | Contiene el trabajo en curso estable. Aquí se integran todas las features completadas.	| develop |
| Feature	      | Se crea para desarrollar una nueva característica. Siempre se bifurca desde _develop_ y se fusiona de vuelta a _develop_.	| _feature/nombre-de-la-tarea_ |
| Release	| Se crea cuando develop está lista para un lanzamiento. Sirve para hacer pruebas finales y aplicar pequeños fixes antes de fusionar a _main_. |	_release/1.0.0_|
| Hotfix	| Se crea directamente desde _main_ para arreglar un bug crítico en producción de forma inmediata. Se fusiona tanto a _main_ como a _develop_. | _hotfix/bug-critico_ |


```mermaid
%% Diagrama de Git Flow

gitGraph
    %% Ramas de Larga Vida (Long-Lived Branches)
    commit id: "Initial Commit"
    branch develop
    checkout develop
    commit id: "Dev Initial Setup"

    %% Feature Development
    branch feature/A
    commit id: "Feat A WIP"
    commit id: "Feat A Done"
    checkout develop
    merge feature/A tag: "Merge Feat A"
    
    %% Otro Feature
    branch feature/B
    commit id: "Feat B WIP"
    checkout develop
    commit id: "Bugfix in Develop"
    checkout feature/B
    commit id: "Feat B Done"
    checkout develop
    merge feature/B tag: "Merge Feat B"

    %% Release Preparation
    branch release/1.0.0
    checkout release/1.0.0
    commit id: "Release Candidate 1"
    commit id: "Fixes in RC"
    
    %% Deploy a Main y Mantenimiento de Develop
    checkout main
    merge release/1.0.0 tag: "v1.0.0"
    commit id: "Tag v1.0.0" type: HIGHLIGHT

    checkout develop
    merge release/1.0.0 tag: "Sync Develop"
    
    %% Hotfix
    checkout main
    branch hotfix/critical
    commit id: "Hotfix Commit" type: REVERSE
    checkout main
    merge hotfix/critical tag: "Merge Hotfix"
    commit id: "Tag v1.0.1" type: HIGHLIGHT

    checkout develop
    merge hotfix/critical tag: "Sync Hotfix to Develop"
```

### Trunk-Based Development (TBD) (Flujo de despliegue rápido)

Es un modelo simplificado, ideal para equipos que practican _Integración Continua (CI)_ y _Despliegue Continuo (CD)_, liberando código varias veces al día y por lo tanto promoviendo _Pull Requests_ muy pequeños. Es más escalable que _Git Flow_ y por lo tanto más usado por equipos grandes. 

Todos los desarrolladores trabajan en una única rama principal a modo de tronco (usualmente llamada _main_ o _master_). El código en esta rama debe estar siempre en un estado desplegable (listo para producción). Se usan ramas de características de muy corta duración (máximo uno o dos días) que salen de _main_ y se fusionan de vuelta a _main_ tan pronto como el trabajo está terminado, revisado y pasa las pruebas.

¿Cómo gestionamos que no se introduzcan en producción errores? Para eso se utilizan las llamadas banderas de características (_Feature Flags_) para ocultar las funcionalidades incompletas o experimentales que se han fusionado en _main_. Esto permite que el equipo despliegue frecuentemente con un nivel de protección en caso de error.

Al contrario que con _GitFlow_, una de sus ventajas es el bajo riesgo a conflictos, ya que las ramas son de corta duración realizando fusiones muy frecuentes. Además el historial de git es más limpio y fácil de entender.

| Tipo de Rama	| Rol y propósito	| Nomenclatura |
| ------------- | --------------- | ------------ |
| La única rama de larga vida. |  Todo el trabajo se fusiona a ella diariamente (o varias veces al día). Debe estar siempre estable. | 	_main_ | 
| Feature	|  Ramas de vida muy corta (horas). Se fusionan rápidamente al tronco ().| 	_feature/pequena-tarea_ | 
| Release/Tag	| No hay rama release. Se usa un tag o una rama de corta vida (release-1.0.0) directamente desde _main_ para marcar la versión. | _v1.0.0 (tag)_ |


## ¿Qué es una bandera de característica?

Con las banderas de características en TBD el proceso consiste en:

1. Escribir el código de la nueva característica.

2. Envolver ese código dentro de una sentencia _IF_ que comprueba el estado de la bandera.

3. Fusionar el código en la rama principal de inmediato, incluso si está incompleto o sin terminar.


```java
// Comprobación de la bandera de característica
if (featureFlagService.isEnabled("nueva_interfaz_de_usuario_v2")) {
    // Código de la característica V2 (solo se ejecuta si la bandera está en ON)
    mostrarNuevaInterfazDeUsuario();
} else {
    // Código de la característica actual/antigua (se ejecuta si la bandera está en OFF)
    mostrarInterfazDeUsuarioAntigua();
}
```

En este caso, la nueva interfaz de usuario (nueva_interfaz_de_usuario_v2) puede estar en el código de _main_ y, por lo tanto, en producción, pero nadie la ve porque el interruptor (la bandera) está en OFF.


### Tipos de banderas

* _Release Toggles (Liberación):_ ocultan una característica grande hasta que está 100% terminada y el equipo de producto quiere liberarla.

* _Experiment Toggles (Experimentación):_ usadas para Pruebas A/B. Se controlan por segmentos de usuarios para ver qué versión rinde mejor.

* _Ops Toggles (Operacionales):_ usadas para el mantenimiento del sistema. Por ejemplo, desactivar temporalmente una función que consume muchos recursos en un pico de tráfico (Kill Switch).

* _Permission Toggles (Permisos):_ Usadas para dar acceso a funcionalidades basadas en la cuenta o el plan del usuario (por ejemplo, funciones Premium).

### Gestión de las banderas

Al contrario de lo que podríamos pensar, la obtención de las banderas no se realiza hardcodeando el código, sino a través de un componente externo y centralizado que se gestiona de manera independiente.

Existen varios provedores de banderas, pero dos libres y que pueden ser self-hosted, pueden ser [unleash](https://github.com/Unleash) y [flagsmith](https://github.com/Flagsmith/flagsmith?tab=readme-ov-file) .

