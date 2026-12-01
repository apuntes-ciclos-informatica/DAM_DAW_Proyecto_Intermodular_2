# 8. Proyecto: la matriz de decisión

Para elegir cualquier herramienta, haz una matriz de decisión: lista los candidatos y puntuación ponderada por criterios. No hay que hacerla científicamente; hay que hacerla explícita (que el «porqué» quede registrado en la memoria del proyecto). 

```text
CRITERIO (peso)          PostgreSQL   MongoDB      SQLite
─────────────────────────────────────────────────────────
Encaje con el modelo (x4)   5            3            4
Coste de aprendizaje (x3)   4            3            5
Ecosistema/comunidad (x2)   5            4            3
Herramientas aula (x1)      5            3            5
─────────────────────────────────────────────────────────
TOTAL PONDERADO            46           31           44
```

Esta matriz es la del SGBD de **TaskFlow**. Fíjate en dos cosas: SQLite compite porque el MVP del aula podría vivir solo en el móvil (Room), y MongoDB pierde por partida doble — su licencia (SSPL) obliga a revisión y su modelo documental no aporta nada a un dominio donde toda relación es estable y predecible. Ganador: PostgreSQL, con Redis delante si el tráfico real lo pide.

| Criterio típico | Qué preguntar | Peso sugerido |
| :--- | :--- | :--- |
| **Encaje con el modelo** | ¿El SGBD encaja con mis entidades y relaciones? | Alto (x4) |
| **Coste de aprendizaje** | ¿Cuántas horas hasta ser productivos (curva)? | Alto (x3) |
| **Comunidad / ecosistema** | ¿Hay documentación, respuestas en StackOverflow, librerías? | Medio (x2) |
| **Licencia** | ¿Es compatible con cómo distribuiré el producto? | Alto (x3-4) |
| **Coste / mantenimiento** | ¿Es gratuito? ¿Hay hosting barato o local? | Medio (x2) |
| **Herramientas del aula** | ¿Lo sé instalar? ¿Me pueden ayudar? | Bajo (x1) |

### El ADR: la memoria de las decisiones

 Muchos equipos profesionales documentan cada decisión arquitectónica en un _ADR_ (*Architecture Decision Record*), un documento de una página que registra: _Contexto_ (¿qué problema?), _Decisión_ (¿qué elegimos?), _Consecuencias_ (¿qué ganamos y qué perdemos?). En PIM2, cada ficha de matriz de decisión puede convertirse en un mini-ADR. Es un estándar del sector.