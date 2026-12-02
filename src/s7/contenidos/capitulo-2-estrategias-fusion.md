# Ramas. Estrategias de fusión

El trabajo con ramas tiene 4 bloques básicos que hay que cononcer:

* Creación de ramas
* Fusión de ramas
* Resolución de conflictos
* Pull Requests

## Creación de ramas

Es la parte más sencilla. El comando:

```bash
$ git checkout -b nombre_rama 
```

Crea, desde la rama en la que me encuentra un nueva rama de nombre _nombre_rama_. Para saber en qué rama nos encontramos podemos hacer ejecutar:

```bash
$ git branch
* main
```
la rama marcada con un * es la rama actual

## Estrategias de fusión

Evidentemente, si las ramas permiten el trabajo por separado, en algún momento tenemos que volver a unir ese trabajo con el resto del código. Para ellos existen varias estrategias de fusión, pero las 3 básicas que hay manejar con soltura son: merge, squash y rebase.

### merge

Es la más sencilla de entender. Al hacer un _merge_, _git_ crea un _commit_ en la rama actual que une las dos ramas, conservando el historial completo y exacto tal y como ocurrió, lo cual facilita la realización de una auditoría. Por contra, cuando hay muchos merges (especialmente pequeños), el historial se vuelve más "ruidoso", más complejo de seguir.

```bash
$ git branch
* main
$ git merge feature
```
<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch feature
    commit id: "C"
    commit id: "D"
    checkout main
    commit id: "E"
    merge feature id: "M"
```
</center>

Prueba en [learngitbranching](https://learngitbranching.js.org/?locale=es_ES) o en [visualizing-git](https://git-school.github.io/visualizing-git/) el proceso de _merge_.


```bash
# Creación de al estructura demo
$ git checkout -b newUI
$ git commit
$ git commit
$ git commit
$ git checkout main
$ git commit
$ git commit
# Fin de la creación de al estructura demo
# Hago el merge
$ git merge newUI
```

En general, es la rama _main/master_ la que va a recibir las modificaciones de otra rama secundaria (es decir, la llamada al _git merge_ se suele hacer desde _main/master_), pero puede darse el caso que que la rama secundaria necesite de una modificación (por ejemplo, la corrección de un bug) realizada en la rama principal. 


<center>

```mermaid
gitGraph
    commit id: "main-A"
    commit id: "main-B"

    branch newUI
    commit id: "UI-1"
    commit id: "UI-2"
    commit id: "UI-3"

    checkout main
    commit id: "main-C"
    commit id: "main-D"

    %% Hotfix: rama para arreglo urgente
    branch hotfix
    commit id: "HF-1"
    commit id: "HF-2"

    %% Merge hotfix -> main
    checkout main
    merge hotfix id: "merge-hotfix"

    %% merge main -> newUI
    checkout newUI
    merge main id: "merge-main-into-newUI"
```

</center>

```bash
# Creación de al estructura demo
$ git checkout -b newUI
$ git commit
$ git commit
$ git commit
$ git checkout main
$ git commit
$ git commit
# Fin de la creación de al estructura demo
# Arreglo un bug urgente de producción
$ git checkout -b hotfix
# dos commits  para arreglar el bug
$ git commit
$ git commit
# Hago el merge con main
$ git checkout main
$ git merge hotfix
# Hago el merge desde la rama secundaria con master para traerme la corrección del bug
$ git checkout newUI
$ git merge master
```

### squash 

La _squash merge_, es una estrategia muy parecido al _merge_ (de hecho es una opción del _merge_), pero en la que git combina todos los _commits_ de una rama en un solo _commit_ antes de unirlos a la rama principal. No deja un _merge commit_, sino un commit único con tus cambios.

> Al ser un commit nuevo, no hay una vinculación directa con ningún _commit_ de la rama secundaria, por lo que esa rama aparece en el grafo desvinculada, sin referencia. De hecho, una opción habitual es eliminarla

De esta manera se consigue que la rama _main_ quede muy limpia ya que para cada rama secundaria (que es una forma de decir por cada _feature_) solo se incorpora un _commit_ que contiene todo lo que se ha necesitado para su implementación. Esto la hace útil para proyectos con múltiples _features_ pequeñas (que son las que generan ese "ruido" del que hablabamos en el apartado anterior) 

Por contra, perdemos trazabilidad, ya que se pierde el historial individual de cada rama.

**Estado inicial (antes del squash merge)**:

<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch feature
    commit id: "C"
    commit id: "D"
    checkout main
    commit id: "E"
```
</center>

**Estado final (después de `git merge --squash feature` y `git commit`)**:

<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch feature
    commit id: "C"
    commit id: "D"
    checkout main
    commit id: "E"
    commit id: "S" type: HIGHLIGHT tag: "Squash: todos los cambios de C y D en un solo commit"
```
</center>

> [!IMPORTANT]
> Después de `git merge --squash feature`, los cambios quedan en el área de staging. Necesitas hacer `git commit` para crear el commit de squash. La rama `feature` queda desvinculada y puede eliminarse.

Prueba en [learngitbranching](https://learngitbranching.js.org/?locale=es_ES) el proceso de _squash merge_.


```bash
# Creación de al estructura demo
$ git checkout -b newUI
$ git commit
$ git commit
$ git commit
$ git checkout main
$ git commit
$ git commit
# Fin de la creación de al estructura demo
# Hago el squash (los cambios quedan en staging)
$ git merge --squash newUI
# Creo el commit único con todos los cambios
$ git commit -m "Feature: nueva interfaz de usuario"
```

### rebase

Es, en cierta manera, una mezcla de las dos estrategias anteriores, ya que en vez de crear un nuevo _commit_, git va a mover la rama principal (desde la que se hace el _rebase_) y la va a posicionar delante de los cambios realizados en la rama secundaria. De esta manera es posible mantener un historial lineal, limpio y con todos los _commits_. El problema es que ese historial cambia ya que el movimiento de los _commits_ realmente es una eliminación y nueva creación (se generan ID nuevos para cada _commit_).

Este cambio de historial puede ser muy problemático, sobre todo en equipos de muchas personas que pueden perderse al no estar ubicados donde pensaban que estaban.

**Estado inicial (antes del rebase)**:

<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch feature
    commit id: "C"
    commit id: "D"
    checkout main
    commit id: "E"
    commit id: "F"
```
</center>

**Estado final (después de `git rebase main` desde feature)**:

<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "E"
    commit id: "F"
    branch feature
    commit id: "C'" type: HIGHLIGHT tag: "rebase: C reescrito con nuevo ID"
    commit id: "D'" type: HIGHLIGHT tag: "rebase: D reescrito con nuevo ID"
```
</center>

> [!IMPORTANT]
> Después del rebase, la rama `feature` ahora apunta después del último commit de `main` (F). Los commits C y D se han reescrito como C' y D' con nuevos IDs, pero contienen los mismos cambios. El historial es lineal y limpio, pero se ha reescrito.

Prueba en [learngitbranching](https://learngitbranching.js.org/?locale=es_ES) o en [visualizing-git](https://git-school.github.io/visualizing-git/) el proceso de _rebase_.


```bash
# Creación de al estructura demo
$ git checkout -b newUI
$ git commit
$ git commit
$ git commit
$ git checkout main
$ git commit
$ git commit
# Fin de la creación de al estructura demo
# Hago el rebase (desde newUI sobre main)
$ git checkout newUI
$ git rebase main
```

Sin embargo, esta estrategia resulta muy interesante en el caso de que una modificación importante de la rama principal deba ser incluida en la secundaria (por ejemplo, la corrección de un bug).

**Estado inicial (antes del rebase)**:

<center>

```mermaid
gitGraph
    commit id: "main-A"
    commit id: "main-B"

    %% Rama newUI (estructura demo) - estado inicial
    branch newUI
    commit id: "UI-1"
    commit id: "UI-2"
    commit id: "UI-3"

    %% Volvemos a main y añadimos dos commits
    checkout main
    commit id: "main-C"
    commit id: "main-D"

    %% Hotfix urgente
    branch hotfix
    commit id: "HF-1"
    commit id: "HF-2"

    %% Merge hotfix -> main
    checkout main
    merge hotfix id: "merge-HF"
```
</center>

**Estado final (después de `git rebase master` desde newUI)**:

<center>

```mermaid
gitGraph
    commit id: "main-A"
    commit id: "main-B"
    commit id: "main-C"
    commit id: "main-D"
    commit id: "merge-HF"

    %% Después del rebase, newUI apunta después de merge-HF
    %% y los commits UI se reescriben
    branch newUI
    commit id: "UI-1'" type: HIGHLIGHT tag: "rebase: commits reescritos"
    commit id: "UI-2'" type: HIGHLIGHT
    commit id: "UI-3'" type: HIGHLIGHT
```
</center>

> [!IMPORTANT]
> Después del rebase, la rama `newUI` ahora incluye todos los commits de `main` (incluyendo el merge del hotfix) y luego los commits UI reescritos. Esto permite que `newUI` tenga las correcciones del hotfix sin crear un merge commit.

```bash
# Creación de al estructura demo
$ git checkout -b newUI
$ git commit
$ git commit
$ git commit
$ git checkout main
$ git commit
$ git commit
# Fin de la creación de al estructura demo
# Arreglo un bug urgente de producción
$ git checkout -b hotfix
# dos commits para arreglar el bug
$ git commit
$ git commit
# Hago el merge con main
$ git checkout main
$ git merge hotfix
# Hago el rebase desde la rama secundaria con master para traerme la corrección del bug
$ git checkout newUI
$ git rebase master
```

### Resumen

| Acción           | Reescribe historial        | Crea merge commit | Historial limpio | Ideal para                          |
| ---------------- | -------------------------- | ----------------- | ---------------- | ----------------------------------- |
| **Merge**        | ❌ No                       | ✔ Sí              | ❌ Menos limpio   | Equipos grandes, auditoría          |
| **Squash merge** | ✔ Sí (solo 1 commit nuevo) | ❌ No              | ✔ Muy limpio     | Features pequeñas, PRs              |
| **Rebase**       | ✔ Sí (todos los commits)   | ❌ No              | ✔ Muy limpio     | Trabajo propio, ramas sin compartir |
