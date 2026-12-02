# Sesión 8: Control de Versiones Profesional con Git/GitHub

**Objetivo:** Dominar un flujo de trabajo de Git para proyectos colaborativos.

**Tipo de Sesión:** Teórica y práctica.

**Ciclos:** ASIR, DAM, DAW.

---

## ¿Por qué un Control de Versiones?

Un sistema de control de versiones (VCS) como Git es una herramienta fundamental para cualquier proyecto tecnológico. Permite:

-   **Rastrear cambios:** Saber quién cambió qué, cuándo y por qué.
-   **Colaborar:** Permitir que varias personas trabajen en el mismo proyecto sin sobrescribir el trabajo de los demás.
-   **Experimentar:** Crear ramas para probar nuevas ideas sin afectar la versión principal del proyecto.
-   **Revertir errores:** Volver a una versión anterior si algo sale mal.

**Git** es el sistema de control de versiones distribuido más popular del mundo. **GitHub** (o GitLab, Bitbucket) es una plataforma web que aloja repositorios de Git y proporciona herramientas adicionales para la colaboración.

## Flujo de Trabajo Profesional: Git Flow

**Git Flow** es un modelo de ramificación para Git que ayuda a organizar el desarrollo y el lanzamiento de versiones. Aunque existen variantes más simples (como GitHub Flow), entender Git Flow proporciona una base sólida.

Las ramas principales son:

-   `main` (o `master`): Contiene el código de producción. Lo que está aquí, está desplegado y funcionando.
-   `develop`: Es la rama de integración para las nuevas características. Cuando está estable, se fusiona en `main` para un nuevo lanzamiento.

Las ramas de soporte son:

-   `feature/*`: Se crean a partir de `develop` para trabajar en una nueva funcionalidad. Una vez terminada, se fusiona de nuevo en `develop`. (Ej: `feature/login-con-google`).
-   `release/*`: Se crean a partir de `develop` cuando se prepara un nuevo lanzamiento. Permiten corregir errores de última hora sin detener el desarrollo de nuevas características en `develop`.
-   `hotfix/*`: Se crean a partir de `main` para corregir un error crítico en producción. Se fusionan tanto en `main` como en `develop`.

## Pull Requests (PR) o Merge Requests (MR)

Una **Pull Request** es el corazón del trabajo colaborativo en GitHub. Es una solicitud para fusionar los cambios de una rama (ej: `feature/login`) en otra (ej: `develop`).

El proceso es:
1.  Haces tus cambios en una rama `feature`.
2.  Subes (`push`) tu rama a GitHub.
3.  Abres una Pull Request.
4.  Tu equipo revisa el código, deja comentarios y sugiere cambios.
5.  Una vez que la PR es aprobada (y las pruebas automáticas pasan), se fusiona.

## Conventional Commits

**Conventional Commits** es una especificación simple sobre cómo escribir los mensajes de los commits. Impone una estructura que hace que los mensajes sean legibles tanto para humanos como para máquinas.

El formato es: `<tipo>(<ámbito opcional>): <descripción>`

-   **Tipos comunes:**
    -   `feat`: Una nueva característica (corresponde a un `MINOR` en versionado semántico).
    -   `fix`: Una corrección de un error (corresponde a un `PATCH`).
    -   `docs`: Cambios en la documentación.
    -   `style`: Cambios que no afectan el significado del código (espacios, formato, etc.).
    -   `refactor`: Un cambio de código que no corrige un error ni añade una característica.
    -   `test`: Añadir o corregir tests.
    -   `chore`: Cambios en el proceso de build o herramientas auxiliares.

**Ejemplo:** `feat(auth): añadir login con Google`

## Para ASIR: Introducción a GitOps

**GitOps** es un paradigma para gestionar la infraestructura y las aplicaciones donde Git es la **única fuente de verdad**.

-   **Cómo funciona:**
    1.  Toda la configuración de la infraestructura (ej: ficheros de Terraform, manifiestos de Kubernetes) está en un repositorio de Git.
    2.  Para hacer un cambio, se abre una Pull Request.
    3.  Una vez que la PR se aprueba y se fusiona, un proceso automático (como GitHub Actions) aplica esos cambios al entorno real.
-   **Beneficios:** Trazabilidad completa, reversiones fáciles (`git revert`), y un flujo de trabajo consistente tanto para desarrolladores como para operadores.

---

### Actividad Práctica

**[Actividad Común]** Simular un ciclo completo:
1.  Crear una rama `feature` a partir de `develop`.
2.  Hacer un cambio (en un fichero de código para DAM/DAW, en un fichero de configuración para ASIR).
3.  Hacer un commit usando la convención de Conventional Commits.
4.  Subir la rama a GitHub.
5.  Crear una Pull Request para fusionar la rama `feature` en `develop`, añadiendo una descripción clara.
