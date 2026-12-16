# Automatización de pruebas

Una suite que solo se ejecuta cuando alguien se acuerda no protege nada. Este capítulo la conecta a dos momentos: antes del _commit_ (lo barato) y en cada _Pull Request_ (lo definitivo).

## Nivel 0: el comando único

Antes de automatizar hay que unificar. Todo el mundo debe poder ejecutar un solo comando y obtener el veredicto:

```json
// package.json (web)
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "test:all": "npm run test && npm run test:e2e"
  }
}
```

```json
// composer.json (api)
{
  "scripts": {
    "test": "php artisan test",
    "test:coverage": "php artisan test --coverage --min=80"
  }
}
```

> `./gradlew test` ya es el comando único en Android. Documenta los cuatro en el `README.md` y en `AGENTS.md`.

## Nivel 1: ganchos (hooks) de pre-commit

Un _hook pre-commit_ es un script que Git ejecuta de forma automática en tu ordenador justo antes de crear un commit. Su función es revisar los cambios que vas a guardar y cancelar el commit si detecta algún error o incumplimiento.

Actúa como un primer filtro local de calidad para detectar fallos antes de subir el código al repositorio compartido. Puedes consultar la documentación oficial sobre cómo funcionan los Git Hooks para ver su comportamiento en detalle.

#### Para qué se usa habitualmente

- Formato y estilo. Ejecutar herramientas como _Prettier_ o _Black_ para asegurar que todo el equipo mantiene el mismo estilo visual.
- Análisis estático (_linters_). Detectar errores de sintaxis, variables sin usar o malas prácticas con herramientas como ESLint o Flake8.
- Seguridad. Bloquear el guardado accidental de contraseñas, tokens o claves API en el código.
- Pruebas rápidas. Lanzar tests unitarios muy ligeros sobre los archivos modificados.

> **Cómo funciona** <br>
> Cuando se ejecuta `git commit`, Git detiene el proceso y lanza el script almacenado en la carpeta oculta `.git/hooks/pre-commit` del proyecto

::: details Opciones por stack
**JS/TS (Vue, React, Node)** — Husky + lint-staged:

```bash
npm i -D husky lint-staged
npx husky init
```

```json
// package.json
"lint-staged": {
  "*.{ts,vue,js}": ["eslint --fix", "vitest related --run"]
}
```

**PHP/Laravel** — CaptainHook o el propio script de Composer:

```json
"scripts": {
  "pre-commit": ["@test"]
}
```

```bash
composer require --dev captainhook/captainhook
vendor/bin/captainhook install
```

**Android** — `lefthook` o el gancho de Gradle:

```yaml
# lefthook.yml
pre-commit:
  commands:
    unit-tests:
      run: ./gradlew testDebugUnitTest --quiet
```

**Cualquiera** — commitlint para que los mensajes sigan Conventional Commits:

```bash
npm i -D @commitlint/cli @commitlint/config-conventional
echo "export default { extends: ['@commitlint/config-conventional'] }" > commitlint.config.js
```
:::

## Nivel 2: GitHub Actions

Prueba en una máquina limpia, con la versión de lenguaje del proyecto y sin la caché local. 

Un ejemplo de un workflow mínimo:

```yaml
# .github/workflows/tests.yml
name: tests

on:
  pull_request:
  push:
    branches: [main, develop]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  backend:
    name: API · Pest
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: secret
          POSTGRES_DB: taskflow_test
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.3'
          coverage: xdebug
      - run: composer install --no-interaction --prefer-dist
      - run: cp .env.example .env && php artisan key:generate
      - run: php artisan test --coverage --min=80
        env:
          DB_CONNECTION: pgsql
          DB_HOST: 127.0.0.1
          DB_DATABASE: taskflow_test
          DB_USERNAME: postgres
          DB_PASSWORD: secret

  frontend:
    name: Web · Vitest
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run test

  e2e:
    name: E2E · Playwright
    runs-on: ubuntu-latest
    needs: [backend, frontend]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7

  android:
    name: Android · JUnit
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: 21 }
      - uses: gradle/actions/setup-gradle@v4
      - run: ./gradlew testDebugUnitTest
```

Cuatro decisiones que están en ese fichero y conviene saber defender:

| Decisión | Por qué |
| :--- | :--- |
| `needs: [backend, frontend]` en E2E | El E2E es costoso: no lo lanzas si lo barato ya falló |
| `concurrency` + `cancel-in-progress` | Si empujas dos commits seguidos, se cancela el run viejo |
| `--coverage --min=80` | El umbral falla el job: la cobertura se convierte en puerta, no en informe |
| `upload-artifact` solo `if: failure()` | El informe de Playwright solo interesa cuando algo se rompe |

> [!TIP] Nunca contra producción
> El CI ejecuta migraciones destructivas, seeds y `RefreshDatabase`. Apunta siempre a una BD efímera del propio job (`services`) o a un contenedor local. Un `tests.yml` que apunta a la URL de producción ha suspendido más de un proyecto.

## Nivel 3: proteger la rama

El CI solo sirve si es obligatorio. En GitHub: *Settings → Branches → Branch protection*:

- [ ] Require status checks to pass (los jobs `API · Pest`, `Web · Vitest`, `E2E · Playwright`).
- [ ] Require a pull request review (1 aprobación, aunque seáis dos).
- [ ] Require branches to be up to date before merging.
- [ ] Do not allow bypassing the above settings (ni el admin).

Complementos útiles:

| Elemento | Qué es | Para qué |
| :--- | :--- | :--- |
| **Badge** en el README | Servicio web |`![tests](https://github.com/usuario/taskflow/actions/workflows/tests.yml/badge.svg)` — señal pública de salud |
| **Plantilla de PR** | (`.github/pull_request_template.md`) | Checklist de test, riesgo y captura |
| **Code owners** | (`.github/CODEOWNERS`) | Asigna revisores por carpeta (`/api/app/Services/ @ana`) |
| **Dependabot** | Herramienta integrada en GitHub que vigila las librerías y paquetes externos del proyecto. | Revisa periódicamente archivos como _package.json_ o _requirements.txt_ y, cuando detecta que una librería tiene una versión nueva o un parche de seguridad, crea automáticamente un _Pull Request_ proponiendo el cambio y disparando los mismo wokflow que el usuario (compilación, pruebas...)  |
| **Staging automático** | Entorno de pruebas en la nube que imita casi de forma idéntica a producción (misma base de datos, servidores y configuraciones, pero con datos de prueba). | Cada vez que se aprueba e integra una nueva funcionalidad en la rama de desarrollo (develop), un flujo automatizado sube esa nueva versión al servidor de staging de forma transparente. Es ahí donde se ejecutan las pruebas E2E |

Plantilla de PR mínima:

```markdown
## Qué cambia
Cierra el sprint solo si no quedan tareas abiertas (#142).

## Cómo se ha probado
- [x] `php artisan test` (12 nuevos, 0 fallos)
- [x] E2E: cerrar sprint con tareas abiertas → error
- [x] Manual: archivadas ya no cuentan

## Riesgo
Medio: toca el cálculo de contadores. Rollback: revert del commit.
```

## Mantener el CI rápido

Un CI lento es un CI que se ignora y se reintenta. Objetivo: menos de 10 minutos en un PR normal.

| Técnica | Efecto |
| :--- | :--- |
| Solo tests afectados (`vitest related`, `--filter`) | Minutos → segundos |
| Caché de dependencias (`setup-node cache`, `setup-gradle`) | Ahorra 1-2 min por job |
| Ejecutar jobs en paralelo (matriz) | 3 jobs de 3 min en vez de 1 de 9 |
| SQLite en memoria para tests que no necesitan Postgres | Evita levantar el servicio |
| E2E solo en PR que tocan `web/` o `api/` (filtro `paths`) | Ahorra el job más caro |

::: details Cómo detectar un test inestable en CI
1. Anota los fallos de dos semanas: ¿el mismo test, en jobs distintos?
2. Ejecútalo 20 veces en local: `for i in $(seq 20); do npx vitest run task-card; done`.
3. Si falla 1 de 20, ya es inestable: arréglalo (reloj, esperas, datos) o **bórralo** con un issue abierto. Un test que se reintenta es peor que ninguno.
:::

## La IA también dentro del CI

Dos usos sensatos, ambos no bloqueantes:

```yaml
# Comentario automático en el PR: resumen de fallos
- run: npm install --global @opencode/cli
- run: opencode run --standalone "Resume en 5 líneas qué tests fallan y por qué"
  if: failure()
  env:
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

```yaml
# Auditoría de tests nuevos: avisa, no bloquea
- run: opencode run --standalone "Revisa los tests añadidos en este PR: señala asserts triviales y casos límite que faltan. No modifiques ficheros."
  env:
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

Reglas para no convertir el CI en una ruleta:

1. **Nunca** des al agente permiso de escritura en un job automático.
2. **Nunca** le pases secretos que no necesite (usa un token de solo lectura).
3. El comentario del agente es **una opinión**, no un gate: el merge lo decide el humano y los tests.
4. Si el agente cuesta más de lo que ahorra, quítalo sin drama.


