# Patrones de Comunicación: APIs y Eventos

En un sistema distribuido, los servicios son como personas en una oficina. Necesitan comunicarse para trabajar.
Existen dos formas de hablar:

> [!TIP] Analogía: Teléfono vs Email
> *   **Llamar por teléfono (Síncrono):** Bloqueante. Necesitas que el otro esté ahí.
> *   **Enviar un Email (Asíncrono):** No bloqueante. El procesado ocurre cuando el receptor puede.

## 📞 1. Comunicación Síncrona (Request-Response)

**Concepto:** "Te pregunto y me quedo bloqueado esperando tu respuesta".
**Ejemplo:** Vas a la ventanilla del banco. No puedes irte hasta que el cajero te atienda.

### Evolución de los Estándares

> [!NOTE] Analogía: Formas de Pedir
> 1.  **REST (La Carta):** Envías un documento completo. Es el estándar universal (HTTP + JSON). Fácil de leer, pero a veces envías demasiados datos.
> 2.  **GraphQL (El Buffet):** El cliente manda. No te sirven el menú entero, tú dices: "Solo quiero el `nombre` y el `precio`".
> 3.  **gRPC (El Código Morse):** Comunicación binaria ultrarrápida. Usado entre servidores internos. Los humanos no pueden leerlo, pero las máquinas lo aman.

### 🛠️ Estrategias de Implementación

:::: tabs

== 🌐 DAW (Backend - REST PHP)

**Contexto:**
REST es el idioma franco de la web. Lo más importante es usar bien los verbos HTTP (`GET` leer, `POST` crear, `PUT` editar, `DELETE` borrar) y los códigos de estado (`200 OK`, `404 Not Found`).

::: details Ver Implementación (API REST)
```php
class UserController {
    // POST /api/users
    public function create() {
        // 1. Recibir JSON del cuerpo de la petición
        $data = json_decode(file_get_contents('php://input'), true);

        // 2. Validación (Fail Fast)
        if (empty($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            // Respondemos con error de Cliente (400)
            http_response_code(400); 
            echo json_encode(['error' => 'Email inválido']);
            return;
        }

        // 3. Éxito
        // ... Guardar en BD ...
        http_response_code(201); // 201 Created
        echo json_encode(['status' => 'Usuario creado']);
    }
}
```
:::

== 📱 DAM (Móvil - GraphQL)

**Contexto:**
Los móviles sufren con el ancho de banda (3G/4G).
REST es ineficiente: si solo quieres mostrar el nombre del usuario, REST te envía el nombre, el email, la dirección, el historial de pedidos...
GraphQL permite pedir **exactamente** lo que necesitas.

::: details Ver Implementación (Query GraphQL)
```kotlin
// definimos la QUERY. Es como SQL pero para APIs.
val query = """
    query GetPerfil {
        user(id: "123") {
            // Solo pido estos dos campos. Ahorro datos.
            name
            avatarUrl
        }
    }
"""

// El cliente Apollo hace la magia
val respuesta = apolloClient.query(query).execute()
// 'respuesta' solo tiene 'name' y 'avatarUrl'. Nada más.
```
:::

== ⚙️ ASIR (Inter-Service - gRPC)

**Contexto:**
Dentro del Data Center, la velocidad es crítica. JSON es lento de procesar (es texto).
**gRPC** usa **Protobuf**, un formato binario mucho más ligero y rápido.
Defines la estructura en un fichero `.proto` y generas código automáticamente para Python, Go, Java...

::: details Ver Definición (Protobuf)
```protobuf
// definicion.proto (Contrato estricto)
syntax = "proto3";

service SaludService {
  // Función RPC
  rpc Check (HealthRequest) returns (HealthResponse);
}

message HealthRequest {
  string servicio = 1; // El '1' es una etiqueta numérica, no el nombre del campo. Ahorra espacio.
}

message HealthResponse {
  bool vivo = 1;
  int32 tiempo_respuesta = 2;
}
```
**Ventaja:** Un mensaje JSON `{ "vivo": true }` ocupa 15 bytes. En Protobuf ocupa 3 bytes. Multiplica por 1 millón de peticiones.

```mermaid
graph LR
    subgraph REST ["REST (JSON - Texto)"]
        JSON["{ 'id': 1, 'active': true }"]
        Size1[Tamaño: ~30 bytes]
    end
    
    subgraph gRPC ["gRPC (Protobuf - Binario)"]
        Proto["08 01 10 01"]
        Size2[Tamaño: ~4 bytes]
    end
    
    style gRPC fill:#bbf,stroke:#333
    Note["Binario: Solo máquinas lo entienden"] -.-> gRPC
```
:::

::::

## 📨 2. Comunicación Asíncrona (Event-Driven)

**Concepto:** "Te dejo un mensaje en el buzón. Tú lo leerás cuando puedas. Yo sigo trabajando".
**El Broker:** Es el cartero o buzón intermedio (RabbitMQ, Kafka).

**¿Por qué es mejor a veces?**
*   **Síncrono (Sin Broker):** Si llamas al Servicio B y está caído, tú fallas. 💥
*   **Asíncrono (Con Broker):** Dejas el mensaje en la cola. Si B está caído, no pasa nada. Cuando reviva, procesará los mensajes acumulados. ✅ **Resiliencia.**

```mermaid
sequenceDiagram
    participant Cliente
    participant API
    participant Cola as Buzón (RabbitMQ)
    participant Worker as Servicio Email

    Cliente->>API: 1. "Regístrame"
    API->>Cola: 2. Deja mensaje: "Enviar Email Bienvenida"
    API-->>Cliente: 3. Responde: "OK, hecho"
    Note right of API: La API NO espera al email.
    
    Worker->>Cola: 4. ¿Hay trabajo?
    Cola-->>Worker: 5. Toma este mensaje
    Worker->>Worker: 6. Enviando Email (Lento)
```

### 🛠️ Estrategias de Implementación

:::: tabs

== ⚙️ ASIR (Infraestructura - Worker PHP)

**Contexto:**
Como administradores, desplegamos **Workers** (Obreros). Son scripts que corren eternamente (Daemons) conectados al Broker. Su trabajo es procesar tareas pesadas en segundo plano.

::: details Ver Implementación (Consumidor RabbitMQ)
```php
#!/usr/bin/env php
<?php
// worker.php - Se ejecuta con supervisord o Docker
$connection = new AMQPStreamConnection('rabbitmq', 5672, 'guest', 'guest');
$channel = $connection->channel();

echo " [*] Esperando mensajes... \n";

// Función que procesa cada tarea
$callback = function ($msg) {
    echo " [x] Recibido: " . $msg->body . "\n";
    
    // Simular tarea pesada IO (Generar PDF, Enviar Email)
    sleep(5); 
    
    echo " [x] Tarea terminada.\n";
    
    // ACK (Acuse de Recibo): "Ya lo he hecho, bórralo de la cola"
    $msg->ack();
};

$channel->basic_consume('cola_emails', '', false, false, false, false, $callback);

// Bucle infinito
while ($channel->is_open()) {
    $channel->wait();
}
?>
```
:::

== 🌐 DAW (Backend - Publisher)

**Contexto:**
La API Web es el **Productor** (Publisher).
Cuando un usuario se registra, la API no envía el email. Simplemente publica un evento "UsuarioRegistrado" en la cola y responde rápido al usuario.

::: details Ver Implementación (Productor)
```php
// En el Controlador
public function register(Request $request) {
    // 1. Guardar usuario en BD
    $user = User::create($request->all());

    // 2. Publicar Evento (Dispara y Olvida)
    // No esperamos a que se envíe el email real.
    // Solo enviamos un mensaje de texto a RabbitMQ. Tarda 2ms.
    Queue::push('cola_emails', json_encode([
        'type' => 'WELCOME_EMAIL',
        'email' => $user->email,
        'name' => $user->name
    ]));

    // 3. Responder rápido
    return response("Usuario creado. Recibirás un email pronto.");
}
```
:::

== 📱 DAM (Móvil - Push Notifications)

**Contexto:**
En móvil, la asincronía viene "del cielo" (La Nube).
Tú no estas conectado a RabbitMQ gastando batería.
Usas **FCM (Firebase Cloud Messaging)**. El servidor envía un evento a Google/Apple, y ellos despiertan tu móvil con una notificación.

::: details Ver Implementación (Handler FCM)
```kotlin
class MyFirebaseMessagingService : FirebaseMessagingService() {
    
    // Esto se ejecuta aunque la app esté cerrada
    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        // Ha llegado un evento asíncrono
        if (remoteMessage.data.isNotEmpty()) {
            val titulo = remoteMessage.data["titulo"]
            val cuerpo = remoteMessage.data["cuerpo"]
            
            // Mostramos la notificación en la barra de estado
            mostrarNotificacion(titulo, cuerpo)
        }
    }
}
```
:::

::::
