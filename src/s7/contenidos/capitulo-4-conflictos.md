# Conflictos
 
Los conflictos en **Git** ocurren cuando el sistema no puede fusionar automáticamente cambios de dos o más fuentes porque se han modificado las mismas partes de un archivo (por ejemplo, las mismas líneas de código) de manera diferente. 

**Git** marca estos conflictos en los archivos afectados con delimitadores como **<<<<<<<, ======= y >>>>>>>**, y deja al usuario la tarea de resolverlos manualmente. Esto asegura que no se pierdan cambios importantes, pero requiere intervención humana para decidir qué versión (o combinación) mantener.
Los conflictos no son errores, sino una protección natural de Git para evitar sobrescrituras accidentales. Pueden surgir en operaciones como _merge_, _rebase_, _pull_, ... . 

Si no se resuelven, **Git** no completará la operación.

## Escenarios habituales

* **Usuario local con múltiples ramas modificando el mismo archivo en las mismas líneas**

  Aunque no es lo más común (porque idealmente se trabaja en ramas aisladas), puede pasar si un desarrollador crea ramas paralelas desde la misma base y edita secciones idénticas (por ejemplo, refactorizando una función compartida). El conflicto surge al intentar mergearlas de vuelta a la rama principal.

  Frecuencia: Baja en equipos organizados, pero alta en experimentos locales o cuando se olvidan de actualizar ramas.

* **Revisión y resolución en pull requests (PRs)**

  Un revisor ve conflictos al intentar fuisionar un PR porque la rama del PR aporta modificaciones ya incluidas en la rama destino (generalmente main) realizadas a posteriori de la creación de la rama del PR.

  Frecuencia: Media-alta en repositorios con múltiples contribuyentes.

* **Dos desarrolladores editando el mismo archivo en ramas diferentes**

  Es una mezcla de los dos anteriores. Podriamos decir que es el escenario clásico en equipos: Developer A y B trabajan en _features_ separadas, pero ambos modifican el mismo módulo (por ejemplo, añadiendo parámetros a una función compartida). Al mergear uno primero, el segundo encuentra conflictos al intentar mergear su rama.

  Frecuencia: Muy alta en proyectos grandes con código monolítico.

* **Actualización de una rama local con cambios remotos importantes**

  Un desarrollador en una rama _feature_ necesita integrar cambios de _main_ (via git pull o git merge origin/main), pero sus ediciones locales chocan con los nuevos commits remotos. Esto es común cuando el proyecto avanza rápido y se añaden features dependientes.

  Frecuencia: Alta en estrategias de ramificación colaborativos.

## Mejores prácticas para evitarlos

* Commits pequeños y atómicos: cambios grandes aumentan el riesgo de superposiciones.
* Pull/rebase frecuente: mantén tu rama actualizada con _main_ para integrar cambios tempranos.
* Comunicación en equipo: usa issues o chats para coordinar ediciones en archivos calientes.
* Workflows como _trunk-based_ para reducir tiempo de divergencia.

## Práctica guiada

**Escenario**

* Estás trabajando en local en una rama llamada _nueva_cancion_.
* El repositorio original ha seguido avanzando: alguien mergeó otros PRs en main que modifican las mismas líneas que tú has tocado en tus commits de _nueva_cancion_.
* Es necesario actualizar tu rama _nueva_cancion_ con lo último de main de R1 porque, por ejemplo, necesitas una corrección de seguridad o una nueva función que ya está en _main_.
* Damos por hecho que _origin_ apunta al _fork_ y _upstream_ al repositorio original.

1. Traer los cambios desde _upstream_

   ```bash
   $ git fetch upstream
   remote: Enumerating objects: 9, done.
   remote: Counting objects: 100% (9/9), done.
   remote: Compressing objects: 100% (4/4), done.
   Desempaquetando objetos: 100% (6/6), 3.38 KiB | 266.00 KiB/s, listo.
   remote: Total 6 (delta 3), reused 4 (delta 2), pack-reused 0 (from 0)
   Desde github.com:0492-0616-0379-PI-DAM-DAW-ASIR/pull_request_workshop
      de3a2fe..c66c21d  main       -> upstream/main
   ```

2. Realizar la fusión, ya sea con merge o con rebase

   ```bash
   $ git rebase upstream/main
   Auto-fusionando songs4programming.md
   CONFLICTO (contenido): Conflicto de fusión en songs4programming.md
   error: no se pudo aplicar 5c5551f... feat: nueva canción de The Postal Service
   ayuda: Resolve all conflicts manually, mark them as resolved with
   ayuda: "git add/rm <conflicted_files>", then run "git rebase --continue".
   ayuda: You can instead skip this commit: run "git rebase --skip".
   ayuda: To abort and get back to the state before "git rebase", run "git rebase --abort".
   No se pudo aplicar 5c5551f... feat: nueva canción de The Postal Service
   ```

   Aparece el conflicto y se indican instrucciones para poder solucionarlo

3. Con _git status_ podemos ver de manera más sencilla cuales son los ficheros involucrados en el conflicto (_rutas no fusionadas_), en este caso únicamente el fichero _songs4programming.md_.

   ```bash
   $ git status
   rebase interactivo en progreso; sobre c66c21d
   El último comando realizado (1 comando realizado):
      pick 5c5551f feat: nueva canción de The Postal Service
   No quedan más comandos.
   Estás aplicando un rebase de la rama 'nueva_cancion' sobre 'c66c21d.
     (corrige los conflictos y ejecuta "git rebase --continue")
     (usa "git rebase --skip" para omitir este parche)
     (usa "git rebase --abort" para volver a tu rama original)

   Rutas no fusionadas:
     (usa "git restore --staged <archivo>..." para sacar del área de stage)
     (usa "git add <archivo>..." para marcar una resolución)
           modificados por ambos:  songs4programming.md

   sin cambios agregados al commit (usa "git add" y/o "git commit -a")
   ```

4. Abrir el archivo conflictivo (_songs4programming.md_). Verás algo así:

   ```text
   # Canciones para programar
   
   |    | Canción | Cantante/Banda | Ciclo | Iniciales |
   | :- | ------- | -------------- | ----- | --------- |
   | 1  | [Visions](https://www.youtube.com/watch?v=nVUWO9vrxio) | Tample  | DAM   | AOO |
   <<<<<<< HEAD
   | 2  | [Way down we go](https://www.youtube.com/watch?v=_erH5iU06K0) | Kaleo  | DAM  | AOO |
   | 3  | [Berghain](https://www.youtube.com/watch?v=htQBS2Ikz6c) | Rosalia  | DAM/DAW/ASIR  | RPL |
   =======
   | 2  | [Way down we go](https://www.youtube.com/watch?v=_erH5iU06K0) | Kaleo  | DAM   | AOO |
   | 3  | [Such great heights](https://www.youtube.com/watch?v=0wrsZog8qXg) | The Postal Service  | DAM  | AOO |
   >>>>>>> 5c5551f
   ```

  > Los símbolos <<<<<<<, ======== y >>>>>>> marcan los bloques problemáticos (en este caso sólo 1) con una etiqueta (_HEAD_ y _5c4441f_) que indican de donde proviene ese trozo de código. En este caso HEAD indica el último _commit_ de _origin_ que acabamos de traer, mientras que _5c5551f_ es el hash del _commit_ local.

5. Resolver el conflicto a mano o mediante las utilidades del IDE o herramienta que hayamos utilizado para abrir el fichero. 

6. Guardar el fichero

7. Añadir el fichero _staged_

   ```bash
   git add songs4programming.md
   ```

8. Continuar el fusionado

   ```bash
   git rebase --continue
   ```

   > La forma de continuar con el fusionado es diferente en función de si se hace un _rebase_ o un _merge_. En caso de un _merge_, simplemente hacemos un commit del fichero sin conflictos con _git commit_.

9. Repetir el proceso con todos los archivos en conflicto que hubieran.

10. Al final _git rebase_ abrirá el editar para redactar el mensaje del _commit_ del _rebase_.