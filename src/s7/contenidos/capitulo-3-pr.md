# Ramas. Pull Request

Un _Pull Request_ (PR) es una solicitud de integración de cambios desde una rama o un fork hacia otra rama principal. Es decir, solo ciertos desarrolladores con un rol determinado, pueden fusionar en _main_. El resto debe solictar permiso (debe solictar un PR) para poder hacerlo. Son necesarios en prácticamente cualquier escenario de desarrollo colaborativo donde se quiera mantener la calidad y la estabilidad del código base. De hec ho, solicitarlo (o aceptarlo según sea su rol) es una de las tareas más habituales en el dia a día de un desarrollador en equipo.

Permite:

* Revisar código antes de integrarlo.
* Mantener la calidad y consistencia del proyecto.
* Discutir cambios y documentar decisiones.
* Activar herramientas CI/CD antes del merge.
* Facilitar el trabajo colaborativo sin romper _main_.

## Flujo de trabajo

<center>

```mermaid
flowchart TD

    A[Crear una rama desde main] --> B[Implementar los cambios]
    B --> C[Subir la rama al repositorio remoto]
    C --> D[Abrir un Pull Request]
    D --> E[Revisión y comentarios]

    E --> F{¿Hay correcciones?}
    F -- Sí --> G[Realizar correcciones<br>y subir nuevos commits]
    G --> E

    F -- No --> H[Aprobación]
    H --> I[Fusionado del Pull Request]
    I --> J[Borrado de rama<br><small>opcional</small>]
```
</center>

## Configuración del repo en GitHub

Antes de empezar a recorrer el flujo de trabajo, lo primero es proteger la rama _main_ (o aquellas que consideremos) para evitar que se realicen _commits_ sobre ella y obligar a que todos los cambios lleguen solo mediante Pull Requests (PR).

> Vamos a realizar la configuración básica (y mínima) para proteger la rama. El número de opciones disponibles es muy grande y escapa la objetivo de esta documentación. Además, ten en cuenta que las opciones que _github_ presenta pueden cambiar, aunque en líneas generales la idea a seguir es la misma.

1. Desde el repo en GitHub vamos a _Settings_ (Configuración) → _Branches_ (Ramas).
2. En la sección _Branch protection rules_, hacemos clic en _Add rule_.

   _Branch name pattern_: _main_ (o _master_)

3. Activamos las siguientes posibilidades:

   * _Require a pull request before merging_

      Es el paso más importante: nadie podrá hacer _push_ directo a _main_.

   * _Require approvals_

      Número mínimo de aprobaciones: normalmente 1 o 2 (1 como mínimo, 2 si el equipo es grande). 
      
   * _Require review from Code Owners_ 
   
      Es opcional pero recomendado. Indica que es olbigatorio que los Code Owners hagan una revisión.

    
![Configuración GitHub. Protección ramas](../../public/img/contenidos/s7/GitHub_protect_branch_PR.png)


## Modelos de colaboración en GitHub

Otro detalle importante a tener en cuenta antes de ver como hacer el PR, es conocer las diferentes maneras que existen para poder colaborar en un proyecto. 

Básicamente existen dos flujos principales para contribuir a un repositorio en GitHub. Cuya elección depende de tu rol en el proyecto (miembro del equipo o contribuidor externo) y del tipo de repositorio (público o privado).

* Colaborador Directo

  Es el modelo más común para equipos internos y la única opción viable para la mayoría de los repositorios privados. El desarrollador tiene que tener permisos de acceso al repositorio original, lo que le permite clonar el repo, ramificar en local, subir la rama y solicitar un PR a la _main_

* Contribución Abierta o _Fork_

  Este modelo es necesario cuando el contribuidor no tiene permisos de escritura en el repositorio original. Se usa típicamente en proyectos de código abierto (públicos) con un número indeterminado de contribuidores externos (o _Outside Collaborators_). El desarrollador, al no tener permisos, debe realizar un fork del repo (bifurcarlo), clonarlo, ramificar en local, subir la rama a su _fork_ y solictar el PR desde su _fork_ hacia el repositorio original.

  > Un fork no es ni más ni menos que un clonado en la nube, en un momento determinado, de un repositorio en la cuenta del usuario que lo solicita

  > Si bien la contribución abierta se puede usar en repositorios privados (si el desarrollador tiene los permisos adecuados), es innecesario y complejo en la práctica. Para repositorios privados, siempre se prefiere un modelo de colaboración directa.

## Revisores

Cualquier persona que tenga permiso de escriture o superior en el repositorio puede ser asignada como _reviewer_ y puede aprobar el PR (incluso aunque no sea _code owner_). De hecho, hasta el propio autor del PR podría aprobar supropio PR.

Aun así, la solución más habitual es la de asignar revisores de manera automática a través del ficheoro _.github/CODEOWNERS_.

## Práctica guiada

Repo de pruebas: [pull_request_workshop](https://github.com/0492-0616-0379-PI-DAM-DAW-ASIR/pull_request_workshop)

### Solicitud

1. Loguearse en GitHub

2. Ir a la [url del repo](https://github.com/0492-0616-0379-PI-DAM-DAW-ASIR/pull_request_workshop) y hacer un fork del repositorio 

3. Clonar fork en local

4. Crear una rama en el local para la nueva _feature_

    ```bash
    git checkout -b nueva_cancion
    ```

5. Añadir una nueva canción en el fichero _song4programming.md_

6. Hacer un _commit_ de la modificación

    ```bash
    $ git add song4programming.md
    $ git commit -m "feat: añadida nueva canción"
    ```
7. Subimos el _commit_ a nuestro repo 

    ```bash
    $ git push --set-upstream origin nueva_cancion
    ```

    > El uso de --set-upstream es debido a que la rama _nueva_cancion_ existe solo en local, y todavía no tiene ninguna relación con una rama en el servidor. _--set-upstream_ permite crearla en el remoto y vincularla. A partir de ese momento ya podremos usar simplemente _git push_.

    la salida del comando, entre otra información, nos indicará algo similar :
    
    ```bash
    remote: Create a pull request for 'nueva_cancion' on GitHub by visiting:
    remote:      https://github.com/GITHUB_USER/pull_request_workshop/pull/new/nueva_cancion
    ```

    Es decir, se nos indica que nos conectemos a nuestro _fork_ para poder solicitar un _PR_.

  8. Acceder a nuestro repo en GitHub y pulsar sobre _Compare & PR_

     <center>

     ![Solicitud de PR](../../public/img/contenidos/s7/PR_fork.png)

     </center>

  9. Crear el PR

     * Indicar sobre quién y desde dónde se quiere hacer el PR. A la izquierda se indica el repo original y la derecha la rama de nuestro repo (el fork). En general viene configurado correctamente por defecto.

        ![Selección de origen y destino](../../public/img/contenidos/s7/PR1_window.png) 

     * Indicar un título al PR. Por defecto viene asignado el mensaje del commit

     * Añadir una descripción. Es muy importante explicar con detalle que se ha hecho, que mejoras se añaden, qué errores se corrigen... 
 
     * Pulsamos en _Create Pull Request_
     
      ![PR solicitado](../../public/img/contenidos/s7/PR2_window.png)


### Revisión

1. El revisor se loguea en GitHub

2. Una vez se accede al repo, en la barra superior le aparecerá los PR pendientes.

  <center>

  ![PR pendientes](../../public/img/contenidos/s7/PRR1.png)

  ![PR pendientes](../../public/img/contenidos/s7/PRR2.png)

  </center>

3. El PR puede haber sido asignado a un revisor determinado o que éste tenga una solictud para aceptar ser el revisor de ese PR. En este caso el revisor puede asignarse a si mismo u optar por solictar a otro(s) revisor(es) que se encarguen de ese PR.

4. Una vez esta asignado, dentro del PR se puede acceder a la revisión

  <center>

  ![PR acceso revisión](../../public/img/contenidos/s7/PRR3.png)

  </center>

5. Desde aquí podemos aprobar el PR, hacer un comentario o solictar cambios para que pueda ser aprobada en un futuro.

 <center>

  ![Fusionar](../../public/img/contenidos/s7/PRR5.png)

  </center>

6. Hacer la fusión con la rama principal. Para ello hay que elegir la estrategia de fusionado.

  <center>

  ![Fusionar](../../public/img/contenidos/s7/PRR6.png)

  </center>


### Actualización del repo local

Si el PR ha sido aprobado y fusionado lo más adecuado es actualizar nuestro repo local, eliminando la rama de la feature y actualizando el código desde el repo original.

1. Añadir, si no lo está, el repositorio original como remoto. Al haber hecho el clone desde el _fork_, _Git_ ha creado un único remo
 
   _Git_ por defecto sólo crea como remoto aquel repositorio desde el cual se ha clonado. En nuestro caso como la clonación se ha hecho a partir del _fork_ realizado del repositorio original, es este él digo que está configurado (generalmente con el alias _origin_). 

   ```bash
   $ git remote -v                                                                
   origin  git@github.com:GITHUB_USER/pull_request_workshop.git (fetch)
   origin  git@github.com:GITHUB_USER/pull_request_workshop.git (push)
   ```

   Es decir, nuestra repo local no sabe de al existencia del repo original, de aquel que hemos "forkeado".

   Para poder tener acceso a su código y actualizar debemos añadir otro remoto, en nuestro caso:

   ```bash
   $ git remote add upstream git@github.com:0492-0616-0379-PI-DAM-DAW-ASIR/pull_request_workshop.git
   $ git remote -v                                                                                  
   origin  git@github.com:GITHUB_USER/pull_request_workshop.git (fetch)
   origin  git@github.com:GITHUB_USER/pull_request_workshop.git (push)
   upstream  git@github.com:0492-0616-0379-PI-DAM-DAW-ASIR/pull_request_workshop.git (fetch)
   upstream  git@github.com:0492-0616-0379-PI-DAM-DAW-ASIR/pull_request_workshop.git (push)
   ```

2. En el repo local, cambiar a la rama _main/master_

   ```bash
   $ git checkout main
   ```

3. Borrar la rama local

   ```bash
   $ git branch -d nueva_cancion
   ```

4. Borrar la rama remota del _fork_ (_origin_)

   ```bash
   $ git push origin --delete nueva_cancion
   ```

5. Traer los cambios desde el repo original (_upstream_)

   ```bash
   $ git fetch upstream
   remote: Enumerating objects: 16, done.
   remote: Counting objects: 100% (16/16), done.
   remote: Compressing objects: 100% (8/8), done.
   remote: Total 13 (delta 5), reused 11 (delta 4), pack-reused 0 (from 0)
   Desempaquetando objetos: 100% (13/13), 3.81 KiB | 354.00 KiB/s, listo.
   Desde github.com:0492-0616-0379-PI-DAM-DAW-ASIR/pull_request_workshop
    * [nueva rama]      main       -> upstream/main
   ```

6. Fusionamos los cambios descagados a la rama local, eligiendo la opción de fusionado que queramos. Por ejemplo:

   ```bash
   $ git merge upstream/main
   ```

   o

   ```bash
   git rebase upstream/main
   ```

7. Ya tenemos actualizado el repo local, pero no nuestro fork de GitHub (_origin_). Simplemente subimos los cambios

   ```bash
   $ git push origin main
   ```

