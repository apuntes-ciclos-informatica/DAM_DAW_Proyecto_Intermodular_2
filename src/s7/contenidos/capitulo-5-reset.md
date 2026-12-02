# Git reset

_git reset_ es un comando poderoso que permite mover la rama actual (HEAD) a un commit específico, modificando el estado del repositorio según el tipo de reset que se utilice. Es una herramienta fundamental para deshacer cambios, reorganizar commits o corregir errores en el historial local.

> [!IMPORTANT]
> _git reset_ modifica el historial de Git. Si ya has hecho _push_ de los commits que quieres resetear, necesitarás usar _force push_ para actualizar el remoto, lo cual puede afectar a otros colaboradores. Úsalo con precaución en ramas compartidas.

## ¿Cuándo usar git reset?

Algunas situaciones comunes donde _git reset_ es útil:

* Deshacer commits locales que aún no se han subido al remoto.
* Eliminar commits que se hicieron por error o que contienen cambios incorrectos.
* Reorganizar el historial antes de hacer _push_ (por ejemplo, combinar varios commits pequeños en uno).
* Descartar cambios en el área de staging o en el directorio de trabajo.
* Corregir el último commit (mensaje incorrecto, archivos olvidados, etc.).

## Los tres tipos de reset

Git ofrece tres modos de reset que difieren en qué partes del repositorio se modifican: el historial (HEAD), el área de staging (índice) y el directorio de trabajo.

### reset --soft

Mueve HEAD al commit especificado, pero **mantiene todos los cambios en el área de staging** (índice). Los archivos modificados quedan listos para hacer commit de nuevo.

**¿Qué modifica?**
* ✅ HEAD: se mueve al commit indicado
* ✅ Área de staging: mantiene los cambios
* ❌ Directorio de trabajo: no se modifica

**Uso típico**: Cuando quieres deshacer commits pero mantener los cambios listos para rehacerlos de forma diferente.

<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "C"
    commit id: "D" type: HIGHLIGHT
    commit id: "E" type: HIGHLIGHT
    commit id: "reset --soft HEAD~2" type: REVERSE
    commit id: "C'" type: HIGHLIGHT tag: "Cambios de D y E en staging"
```

</center>

Prueba en [learngitbranching](https://learngitbranching.js.org/?locale=es_ES) o en [visualizing-git](https://git-school.github.io/visualizing-git/) el proceso de _reset --soft_.

:::: tabs

== 🌐 Plataformas interactivas

```bash
$ git commit -m "A"
$ git commit -m "B"
$ git commit -m "C"
$ git commit -m "D"
$ git commit -m "E"
$ git reset --soft HEAD~2
```

== 💻 Repositorio local

```bash
# Creación de la estructura demo
$ echo "Contenido A" > archivo.txt
$ git add archivo.txt
$ git commit -m "A"

$ echo "Contenido B" >> archivo.txt
$ git add archivo.txt
$ git commit -m "B"

$ echo "Contenido C" >> archivo.txt
$ git add archivo.txt
$ git commit -m "C"

$ echo "Contenido D" >> archivo.txt
$ git add archivo.txt
$ git commit -m "D"

$ echo "Contenido E" >> archivo.txt
$ git add archivo.txt
$ git commit -m "E"
# Fin de la creación de la estructura demo

# Deshacer los últimos 2 commits, manteniendo los cambios en staging
$ git reset --soft HEAD~2
$ git status
# Observa que los cambios están en staging
$ git log --oneline
# Observa que HEAD se movió 2 commits atrás
```

::::

### reset --mixed (por defecto)

Mueve HEAD al commit especificado y **limpia el área de staging**, pero **mantiene los cambios en el directorio de trabajo** como modificaciones sin añadir.

**¿Qué modifica?**
* ✅ HEAD: se mueve al commit indicado
* ✅ Área de staging: se limpia (los cambios salen del staging)
* ❌ Directorio de trabajo: mantiene los cambios como modificaciones

**Uso típico**: Cuando quieres deshacer commits y también quitar los cambios del staging, pero mantenerlos en el directorio para revisarlos o modificarlos antes de volver a hacer commit.


<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "C"
    commit id: "D" type: HIGHLIGHT
    commit id: "reset --mixed HEAD~1" type: REVERSE
    commit id: "C'" type: HIGHLIGHT tag: "Cambios de D como modificaciones"
```

</center>

Prueba en [learngitbranching](https://learngitbranching.js.org/?locale=es_ES) o en [visualizing-git](https://git-school.github.io/visualizing-git/) el proceso de _reset --mixed_.

:::: tabs

== 🌐 Plataformas interactivas

```bash
$ git commit -m "A"
$ git commit -m "B"
$ git commit -m "C"
$ git commit -m "D"
$ git reset HEAD~1
# O explícitamente:
$ git reset --mixed HEAD~1
```

== 💻 Repositorio local

```bash
# Creación de la estructura demo
$ echo "Contenido A" > archivo.txt
$ git add archivo.txt
$ git commit -m "A"

$ echo "Contenido B" >> archivo.txt
$ git add archivo.txt
$ git commit -m "B"

$ echo "Contenido C" >> archivo.txt
$ git add archivo.txt
$ git commit -m "C"

$ echo "Contenido D" >> archivo.txt
$ git add archivo.txt
$ git commit -m "D"
# Fin de la creación de la estructura demo

# Deshacer el último commit, los cambios quedan como modificaciones sin añadir
$ git reset HEAD~1
# O explícitamente:
$ git reset --mixed HEAD~1
$ git status
# Observa que los cambios están como modificaciones sin añadir
$ git log --oneline
# Observa que HEAD se movió 1 commit atrás
```

::::

### reset --hard

Mueve HEAD al commit especificado, **limpia el área de staging** y **descarta todos los cambios del directorio de trabajo**. Es el más destructivo de los tres.

**¿Qué modifica?**
* ✅ HEAD: se mueve al commit indicado
* ✅ Área de staging: se limpia
* ✅ Directorio de trabajo: se descartan todos los cambios

> **⚠️ Advertencia**: _reset --hard_ elimina permanentemente los cambios no commiteados. Asegúrate de que no necesitas esos cambios antes de usarlo.

**Uso típico**: Cuando quieres deshacer commits y descartar completamente todos los cambios, volviendo el repositorio exactamente al estado del commit indicado.

<center>

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "C"
    commit id: "D" type: HIGHLIGHT
    commit id: "E" type: HIGHLIGHT
    commit id: "reset --hard HEAD~2" type: REVERSE
    commit id: "C'" type: HIGHLIGHT tag: "Estado limpio, sin cambios"
```

</center>

Prueba en [learngitbranching](https://learngitbranching.js.org/?locale=es_ES) o en [visualizing-git](https://git-school.github.io/visualizing-git/) el proceso de _reset --hard_.

:::: tabs

== 🌐 Plataformas interactivas

```bash
$ git commit -m "A"
$ git commit -m "B"
$ git commit -m "C"
$ git commit -m "D"
$ git commit -m "E"
$ git reset --hard HEAD~2
```

== 💻 Repositorio local

```bash
# Creación de la estructura demo
$ echo "Contenido A" > archivo.txt
$ git add archivo.txt
$ git commit -m "A"

$ echo "Contenido B" >> archivo.txt
$ git add archivo.txt
$ git commit -m "B"

$ echo "Contenido C" >> archivo.txt
$ git add archivo.txt
$ git commit -m "C"

$ echo "Contenido D" >> archivo.txt
$ git add archivo.txt
$ git commit -m "D"

$ echo "Contenido E" >> archivo.txt
$ git add archivo.txt
$ git commit -m "E"
# Fin de la creación de la estructura demo

# Deshacer los últimos 2 commits y descartar todos los cambios
$ git reset --hard HEAD~2
$ git status
# Observa que el directorio está limpio, sin cambios
$ git log --oneline
# Observa que HEAD se movió 2 commits atrás
```

::::

## Comparación de los tres tipos

| Tipo de reset | Mueve HEAD | Limpia staging | Mantiene cambios en trabajo | Uso recomendado |
| ------------- | ---------- | -------------- | --------------------------- | --------------- |
| **--soft**    | ✅ Sí      | ❌ No          | ✅ Sí (en staging)          | Reorganizar commits manteniendo cambios |
| **--mixed**   | ✅ Sí      | ✅ Sí          | ✅ Sí (como modificaciones) | Deshacer commits pero revisar cambios |
| **--hard**    | ✅ Sí      | ✅ Sí          | ❌ No                       | Descartar todo y volver a un estado limpio |

## Resetear una rama en local

Para resetear una rama local a un commit específico, primero necesitas identificar el commit objetivo. Puedes usar:

```bash
# Ver el historial de commits
$ git log --oneline

# Ver el historial de forma más compacta
$ git log --oneline --graph --all
```

Una vez identificado el commit, puedes resetear usando:

```bash
# Resetear al commit específico (reemplaza <commit-hash> con el hash del commit)
$ git reset --soft <commit-hash>
$ git reset --mixed <commit-hash>
$ git reset --hard <commit-hash>

# O usar referencias relativas
$ git reset --soft HEAD~1    # Un commit atrás
$ git reset --soft HEAD~3    # Tres commits atrás
$ git reset --soft origin/main  # Al estado de origin/main
```

## Actualizar la rama remota (origin) después de reset

Cuando haces _reset_ en una rama local que ya había sido subida al remoto, el historial local y remoto divergen. Git te pedirá hacer un _force push_ para actualizar el remoto.

> **⚠️ Importante**: Solo haz _force push_ en ramas que trabajas tú solo o cuando estés seguro de que no afectará a otros colaboradores. Nunca hagas _force push_ en _main_ o ramas compartidas sin coordinación.

### Force push con --force

```bash
# Después de hacer reset local
$ git reset --hard HEAD~2

# Actualizar el remoto (sobrescribe el historial remoto)
$ git push --force origin nombre-rama
```

### Force push con --force-with-lease (recomendado)

Es más seguro que `--force` porque verifica que el remoto no ha cambiado desde tu último _fetch_. Si alguien más ha hecho _push_ mientras tanto, el comando fallará y te avisará.

```bash
# Después de hacer reset local
$ git reset --hard HEAD~2

# Actualizar el remoto de forma segura
$ git push --force-with-lease origin nombre-rama
```

### Ejemplo completo: resetear y actualizar remoto

:::: tabs

== 🌐 Plataformas interactivas

Simula el proceso de reset y force push en [learngitbranching](https://learngitbranching.js.org/?locale=es_ES) o [visualizing-git](https://git-school.github.io/visualizing-git/):

```bash
# Utilizar el modo Free Explore with Remote
# Crear estructura inicial
$ git commit -m "A"
$ git checkout -b feature
$ git commit -m "B"
$ git commit -m "C"

$ git push

# Resetear (simula que C ya estaba en el remoto)
$ git reset --hard HEAD~1
$ git push --force origin rama

# En las plataformas interactivas, el reset muestra visualmente
# cómo el remoto (simulado) quedaría desincronizado
# El efecto es similar a hacer force push
```

== 💻 Repositorio local real

Este ejemplo requiere un repositorio con un remoto configurado:

```bash
# Creación de la estructura demo (en un repositorio con remoto configurado)
$ git checkout -b feature
$ git commit -m "Commit base"
$ git commit -m "Commit anterior"
$ git commit -m "Commit que quiero eliminar"
$ git push origin feature
# Fin de la creación de la estructura demo

# 1. Ver el estado actual
$ git log --oneline
# abc1234 (HEAD -> feature, origin/feature) Commit que quiero eliminar
# def5678 Commit anterior
# ghi9012 Commit base

# 2. Resetear localmente (eliminar el último commit)
$ git reset --hard HEAD~1

# 3. Verificar el estado local
$ git log --oneline
# def5678 (HEAD -> feature) Commit anterior
# ghi9012 Commit base

# 4. Intentar push normal (fallará porque los historiales divergen)
$ git push origin feature
# Error: Updates were rejected because the remote contains work...

# 5. Actualizar el remoto con force push
$ git push --force-with-lease origin feature

# 6. Verificar que el remoto se actualizó
$ git log --oneline --all
# def5678 (HEAD -> feature, origin/feature) Commit anterior
# ghi9012 Commit base
```

::::

### Visualización del flujo de `git reset` y `force-push`

**Estado inicial (antes del reset)**:

Tanto el HEAD local como `origin/feature` apuntan al commit **C**.

<center>

```mermaid
gitGraph
    commit id: "A" tag: "main"
    branch feature
    checkout feature
    commit id: "B"
    commit id: "C" tag: "HEAD y origin/feature"
```

</center>

**Estado después del reset (local y remoto divergen)**:

**Después de `git reset --hard HEAD~1`**: El HEAD local retrocede al commit **B**, pero `origin/feature` sigue apuntando al commit **C** (creando una divergencia).

<center>

```mermaid
gitGraph
    commit id: "A" tag: "main"
    branch feature
    checkout feature
    commit id: "B" tag: "HEAD local (después reset)"
    branch origin-feature
    checkout origin-feature
    commit id: "C" tag: "origin/feature (desincronizado)"
```

</center>

**Estado final (después del force push)**:

**Después de `git push --force-with-lease`**: `origin/feature` se actualiza para coincidir con el HEAD local (commit **B**), eliminando el commit **C** del historial remoto y sincronizando ambos nuevamente.
<center>

```mermaid
gitGraph
    commit id: "A" tag: "main"
    branch feature
    checkout feature
    commit id: "B" tag: "HEAD y origin/feature (sincronizados)"
```

</center>


## Recuperar cambios después de reset --hard

Si accidentalmente hiciste `reset --hard` y perdiste cambios, Git mantiene una referencia a los commits durante un tiempo (generalmente 30 días). Puedes recuperarlos usando:

```bash
# Ver commits "perdidos"
$ git reflog

# Recuperar un commit específico
$ git reset --hard <commit-hash-del-reflog>
```
