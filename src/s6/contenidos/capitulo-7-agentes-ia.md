# 7. Agentes de IA

## El nuevo eje de la decisión

La categoría más joven. Un agente de IA de programación no solo autocompleta líneas: entiende el repositorio, edita ficheros, ejecuta comandos y revisa su propio resultado. Se elige con los mismos ejes de esta sesión — licencia, coste, curva — más uno nuevo: la privacidad del código.

| Agente | Qué es | Licencia / coste | Encaja si… |
| :--- | :--- | :--- | :--- |
| **opencode** | Agente CLI/TUI **open source**, agnóstico del modelo | OSS (MIT) · agente gratis, 	modelo *BYOK* | quieres privacidad (hasta modelo local con Ollama) y no casarte con ninguna marca |
| **Codex (OpenAI)** | Agente de OpenAI: en ChatGPT + CLI + editor | herramienta libre; el servicio va por suscripción ChatGPT | ya usas ChatGPT y quieres integración directa |
| **Claude Code (Anthropic)** | Agente agéntico en terminal/IDE, con soporte MCP | herramienta propietaria de Anthropic · requiere Claude Pro/Max o API | buscas el flujo agéntico más corto con credenciales de Anthropic |
| **Antigravity (Google)** | IDE agéntico de Google (sobre VS Code), Gemini integrado | gratuito en fase *preview* | quieres el flujo de agente dentro de un IDE completo, sin pagar |
| **Freebuff** | Agente gratuito (Buffy) en el chat del proyecto, con acceso al repo | gratuito, con modelo incluido | empezar sin instalar nada y sin segunda suscripción |

Los cinco criterios para elegir agente
 - 1. **Privacidad**: ¿tu código sale del equipo? Los agentes con modelos locales son los más reservados; los de nube envían el código al proveedor — y el código de un proyecto de empresa no es tuyo solo. 
 - 2. **Coste real**: ¿gratis por cuota, suscripción o pago por tokens? Comprueba si el modelo está incluido o se factura aparte.
 - 3. **Trazabilidad**: el resultado debe aparecer en commits y PR revisables, no en archivó pegado a lo loco. Sin revisión humana, no hay entrega.
 - 4. **Aporte a la curva**: la IA reduce el valle de aprendizaje al principio, pero no enseña arquitectura ni decide qué vale la pena construir.
 - 5. **Lock-in**: si toda tu memoria depende de un agente concreto, cambiar de agente es tan costoso como cambiar de SGBD.

::: details ¿De quién es el código que escribe la IA?

El marco en vigor exige **contribución humana** para que exista obra protegida: el agente es una herramienta, como lo fue el IDE — el responsable sigue siendo quien entrega. Tres reglas prácticas:

1.  Revisa todo el código generado (por diferencias, no por el resultado final).
2.  Documenta en la memoria **qué agente y qué modelos** usaste: la transparencia es un plus de profesionalidad, igual que la tabla de licencias.
3.  **Nada de secretos en los prompts**: ni claves, ni `.env`, ni datos personales de terceros.

:::

Para tu proyecto, el agente es un tercer miembro del equipo que hay que registrar: qué agente, con qué modelo y con qué reglas (el prompt de sistema del proyecto). Y busca el binomio correcto: el agente es estupendo editando código entendido, pero decidir qué caso de uso merece la pena sigue siendo trabajo humano — para eso está la matriz de la sesión 5 (valor/esfuerzo).