# Git stash

_git stash_ es una herramienta que permite guardar cambios sin hacer _commit_ y dejar el directorio de trabajo limpio. Es como guardar tenmporalmente el trabajo para poder cambiar de rama sin perder el trabajo realizado en ese momento.

Unas situaciones donde su uso es habitual:

* Estamos trabajando en una _feature_ y aparece un bug urgente que debes arreglar en otra rama.

* Se ha estado modificando archivos pero todavía no se quiere hacer _commit_ porque no es un estado válido.

* Se está explorando una idea y se quiere dejar el estado actual guardado sin subirlo.

* Es necesario actualizar la rama actual (_git pull_) pero hay cambios que todavía no se han "commiteado".

Los datos se alacenan en una pila, de manera que cada nuevo _stash_ se apila sobre el anterior. Esto podría hacer pensar que sólo seria posible acceder al último, pero no es así. **Git** permite aplicar, soltar o inspeccionar cualquier entrada del stash, sin importar su posición.

> Por defecto, _stash_ no guarda los fichero nuevos. Es necesario indicarlo explicitamente

<center>

```mermaid
flowchart LR
A[Trabajo con cambios sin commit] --> B[git stash]
B --> C[Rama queda limpia]
C --> D[Cambiar de rama / actualizar / arreglar bug]
D --> E[git stash pop/apply]
E --> F[Retomamos los cambios en la nueva base]
```
</center>

<center><small>Flujo de trabajo</small></center>

## Comandos

### Guarda un stash

```bash
git stash save "Cambios en UI"
```

### Ver todos los stash

```bash
   $ git stash list
```

### Aplicar y borrar un stash específico

```bash
git stash pop stash@{2}
```

### Aplicar un stash específico (sin borrarlo)

```bash
git stash apply stash@{2}
```

### Borrar un stash específico

```bash
git stash drop stash@{2}
```

### Borrar todos los stash

```bash
git stash clear
```

## Práctica guiada

1. Crea una rama, por ejemplo pruebas_stash

```bash
$ git checkout -b pruebas_stash
```

2. Modifica algunos archivos y grabalos

3. Crea un archivo nuevo

4. Comprueba el estado de repo

   ```bash
   $ git status
   ```

5. Guarda el trabajo de manera tenmporal
 
   ```bash
   $ git stash save "Prueba de stash"
   ```

6. Comprueba que se ha grabado correctamente

   ```bash
   $ git stash list
   ```

7. Comprueba que los ficheros modificados están como antes de comenzar la modificación. El fichero nuevo creado sí que estará ya que _stash_ no los guarda.

8. Recupera y elimina el _stash_

   ```bash
   $ git stash pop
   ```

9. Crea el _stash_ pero incluyendo el fichero nuevo

   ```bash
   $ git stash save "Prueba de stash" -u
   ```

10. Comprueba de nuevo el estado del repo.

11. Recupera y elimina el _stash_

   ```bash
   $ git stash pop
   ```