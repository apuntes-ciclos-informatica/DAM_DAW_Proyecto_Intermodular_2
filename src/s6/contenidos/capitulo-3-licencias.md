# 3. Tipos de Licencias

## Familias

Tu proyecto es tuyo, pero probablemente use bibliotecas de terceros. Saber qué licencia tiene cada dependencia es una obligación profesional (y legal).

| Familia | Filosofía | Riesgo para tu proyecto | Ejemplos |
| :--- | :--- | :--- | :--- |
| **Permisiva** | «Haz lo que quieras, pero cita al autor» | Casi nulo | MIT, Apache 2.0, BSD-3 |
| **Copyleft débil (LGPL)** | El código de la librería debe seguir libre, pero enlazado dinámicamente no contamina tu app | Bajo / Medio | LGPL 2.1, LGPL 3.0 |
| **Copyleft fuerte (GPL)** | Si distribuyes un binario que incluye licencia GPL, todo tu proyecto debe ser GPL (efecto «viral») | Alto en productos cerrados | GPL 3.0, GPL 2.0 |
| **Copyleft de red (AGPL)** | GPL + «si los usuarios usan tu app por red», también aplica la GPL: mata el truco de «la distribuyo como SaaS, no como binario» | Muy alto en SaaS | AGPL 3.0 |
| **SaaS / Propietaria** | No compras el código: pagas por el uso (o los datos) | Encierro (vendor lock-in), costes variables | Licencias comerciales, APIs de pago |

::: details Ver el «tóxico» más común: GPL y tu API de pago

Imagina que usas una librería de hashing con licencia GPL 3.0 y tu producto final es una aplicación Android propietaria que cobras por freemium:

1.  GPL exige que quien recibe el binario (el APK), reciba también el código fuente de todo (tu app incluida) bajo GPL.
2.  Si eso no te interesa, no puedes distribuirla: el GPL «contamina» el producto final.
3.  Alternativa: buscar una librería con licencia MIT o Apache 2.0 (que no exigen revelar tu código), o encapsular la GPL en un servicio separado (que se comunica por HTTP) si la licencia lo permite expresamente.

Por eso, la primera pregunta antes de añadir una dependencia es: ¿qué licencia tiene? (Y la segunda: ¿es compatible con la forma en que distribuiré mi proyecto?)

:::

## El desafío: licencias en el mundo real

*   **MIT / Apache 2.0**: el pan de cada día de JavaScript (React, Vue, Tailwind integralmente MIT). Úsalo sin miedo.
*   **GPL 3.0**: mueve tu lógica a un proyecto de software de infraestructura (como Nextcloud o WordPress) — muy común en el software «del servidor».
*   **AGPL 3.0**: el estándar de facto del software de infraestructura moderno (MinIO, Grafana, Dart...). Si montas un SaaS sobre él, tu SaaS debe ser AGPL.
*   **Sin licencia (`Unlicensed`)**: **el código no es libre**: por defecto, todos los derechos reservados. No lo uses. Nunca.
*   **Generar PDFs/facturas**: iText es _AGPL-3.0_ (o una licencia comercial cara), OpenPDF es _LGPL/MPL_, y dompdf _LGPL-2.1_; una mala elección aquí obliga a liberar el proyecto entero para imprimir una factura de 50 KB. Es el clásico ejemplo de licencia «trampa» en bibliotecas auxiliares.

> [!WARNING] La trampa clásica del copyleft. No es «la licencia es mala», es «la licencia es incompatible con mi modelo de negocio». Un ángel (una lib GPL) te salva el trabajo de 20 horas, y en el trámite te convierte el proyecto entero en GPL. Revisa licencias antes de añadir la dependencia, y documentarlo en la memoria (tabla de dependencias y sus licencias) es un plus de profesionalidad.

::: details ¿Qué licencias tiene el stack de TaskFlow?

| Componente | Licencia | Consecuencia |
| :--- | :--- | :--- |
| **Compose, Retrofit, Room** (app Android) | Apache-2.0 | Sin drama |
| **SQLite** (copia local del móvil) | Dominio público | Sin drama |
| **Laravel / FastAPI** (API) | MIT | Sin drama |
| **PostgreSQL** (SGBD del núcleo) | PostgreSQL License (permisiva, tipo BSD) | Sin drama |
| **Redis** (caché) | BSD hasta v7.4; ≥7.4 es RSALv2/SSPL/AGPL | Solo vigila si modificas el servidor |
| **Firebase / Play Billing** (opcionales) | **SDK comerciales** | No es libre vs. no-libre: son términos de uso |

Moraleja: un stack entero puede ser Apache/MIT y aun así arrastra un SDK comercial — la columna clave no es la licencia de lo obvio, es la de lo accesorio.