# 2. Tipos de SGBD

### El ecosistema: Relacional vs. NoSQL

No hay «mejor» SGBD: hay el adecuado para tu modelo de datos.

> [!TIP] Analogía: el taller vs. el almacén.
>  Un SGBD relacional es un taller de precisión: cada pieza (fila) tiene su sitio exacto (esquema), las relaciones están atornilladas (FK) y las herramientas de calidad (transacciones ACID) son estrictas. Un SGBD documental/NoSQL es un almacén logístico: guardas palés (documentos JSON) de cualquier forma, es rapidísimo para «meter y sacar», pero no importa cómo *están* conectadas las cajas, sino a qué velocidad fluyen.

| Grupo | Modelo de datos | Fortaleza | Debilidad | Ejemplos |
| :--- | :--- | :--- | :--- | :--- |
| **Relacional (SQL)** | Tablas y filas, esquema `fijo` | Integridad ACID, `JOIN`s complejos, 50 años de madurez | Escalado horizontal complejo, esquema rígido | PostgreSQL, MySQL, SQLite |
| **Documental** | Colecciones de documentos JSON | Flexibilidad de esquema, agnóstico a evolución | Sin `JOIN`s nativos, consistencia eventual | MongoDB, Firestore |
| **Clave-valor** | Diccionario gigante en memoria | Latencia microsegundos, caché y sesiones | Persistencia limitada, sin relaciones | Redis, Memcached |
| **Grafos** | Nodos y aristas (relaciones) | Consultas de conexiones profundas | Ecosistemas más pequeños, curva de aprendizaje steep (expressiones tipo Cypher) | Neo4j, Memgraph |
| **Columnas / Analíticas** | Columnas comprimidas, escaneo masivo | Agregaciones sobre millones de filas | No apto para OLTP (transaccionales) | Cassandra, ClickHouse |

```mermaid
mindmap
  root((Elección SGBD))
    Relacional
      Transacciones ACID
      Datos con relaciones
      PostgreSQL es el default
    Documental
      Esquema flexible
      Catálogos, perfiles
      Evolución rápida
    Clave-valor
      Cache
      Sesiones
      Contadores
    Grafos
      Redes sociales
      Recomendaciones
    Columnas
      Big Data
      Analítica
```
## Ejemplos de la industria

Cada SGBD domina un terreno: 
 * **Banca y pagos** → relacional (PostgreSQL, Oracle); 
 * **Chat y estado «en línea»** de WhatsApp → clave-valor (Redis) delante del almacenamiento de mensajes; 
 * **Recomendador o red social** → grafo (Neo4j); 
 * **Analítica sobre millones de eventos** → columnar (ClickHouse);
 * **Catálogo que muta a diario** → documental (MongoDB).

### La regla práctica

Para un proyecto básico (una app de gestión con usuarios, proyectos y tareas), la respuesta casi siempre es:

*   **PostgreSQL (relacional)** como SGBD principal. Es open source, soporta ACID y `JSONB` (semi-documental), y hay experiencia en el aula.
*   **Redis (clave-valor)** como caché si el rendimiento es un requisito (sesiones, tokens, listas de «pendientes»).
*   **MongoDB o un grafo** solo si tu dominio se define por documentos *sin relaciones predecibles* o por *conexiones profundas* (redes sociales, recomendadores).

::: details Ver SQL vs NoSQL: el mismo catálogo de productos

```sql
-- PostgreSQL: el catálogo es una tabla, las categorías OTRA tabla
CREATE TABLE categorias (
  id   SERIAL PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL
);
CREATE TABLE productos (
  id            SERIAL PRIMARY KEY,
  nombre        VARCHAR(120) NOT NULL,
  precio        NUMERIC(10,2) NOT NULL,
  categoria_id  INT REFERENCES categorias(id)  -- FK: integridad
);
-- Consulta: ¿cuántos productos de cada categoría hay?
SELECT c.nombre, COUNT(p.id)
FROM productos p JOIN categorias c ON c.id = p.categoria_id
GROUP BY c.nombre;
```

```javascript
// MongoDB: el catálogo es una colección de documentos flexibles
// db.productos.insertOne({
//   nombre: "Teclado mecánico",
//   precio: 89.99,
//   categoria: { nombre: "Periféricos" },  // incrustado (denormalizado)
//   etiquetas: ["rgb", "switch-rojo"]      // sin esquema: cada doc es una isla
// })
// Consulta equivalente: cuenta por categoría
// db.productos.aggregate([
//   { $group: { _id: "$categoria.nombre", total: { $sum: 1 } } }
// ])
```

**Diferencia clave:** en SQL, cambiar una categoría es un `UPDATE` en una tabla (y afecta a todos los productos). En Mongo, si la categoría está incrustada, hay que actualizar **cada documento** uno a uno (o usar `$lookup`, que es menos cómodo que un `JOIN`).

:::

### 2.3 ¿Y si no sé elegir?

**Empieza en relacional (PostgreSQL).** El 90&nbsp;% de los proyectos empiezan y acaban bien con él. Ayúdate de una regla de tres:

1.  ¿Tienes **entidades con relaciones estables** (usuarios ↔ tareas)? → Relacional.
2.  ¿Tienes un **cuello de botella de lectura** (1000 req/s en la portada)? → Añade una **capa de caché** (Redis) delante, no cambies de SGBD.
3.  ¿Tu problema es **nativo de grafos** (¿"amigos de amigos que saben X"?), de **documentos desacoplados** o de **series temporales**? Entonces sí, evalúa NoSQL específico.