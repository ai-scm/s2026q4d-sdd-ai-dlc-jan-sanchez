# Contrato HTTP

El servidor usa el puerto 3000. Los formularios y los endpoints comparten origen. Los CSV permanecen en el directorio privado `data/`.

## Página del taller

`GET /` devuelve la página con los formularios de registro y feedback. Cada formulario identifica los campos requeridos y opcionales y muestra mensajes de confirmación o error junto a sus controles.

## Envíos

Ambos endpoints reciben un objeto JSON con `Content-Type: application/json`.

| Método y ruta | Objeto válido mínimo | Campos opcionales |
| --- | --- | --- |
| `POST /api/registrations` | `{"name":"Ana Pérez"}` | `email` y `role`, ambos texto |
| `POST /api/feedback` | `{"rating":5}` | `comment`, texto |

Los campos opcionales pueden omitirse o enviarse como cadenas vacías. Se validan los tipos, el rango de `rating` y el formato de `email` según el [modelo de datos](../data-model.md). Los campos ajenos al contrato se rechazan, incluidos los identificadores de asistente en feedback.

## Respuestas

Las respuestas de estos POST tienen cuerpo JSON.

| Estado | Cuándo | Cuerpo |
| --- | --- | --- |
| `201 Created` | Se agregó la fila | `{"message":"Registro guardado."}` o `{"message":"Feedback guardado."}` |
| `400 Bad Request` | Cuerpo JSON inválido o datos fuera del contrato | `{"message":"Revisa los datos del envío."}`. Cuando corresponde, incluye `fieldErrors` con mensajes por campo. |
| `413 Payload Too Large` | Cuerpo por encima del límite de 100 KB del analizador JSON | `{"message":"El envío supera el tamaño permitido."}` |
| `415 Unsupported Media Type` | Tipo de contenido distinto de JSON | `{"message":"El envío debe estar en formato JSON."}` |
| `500 Internal Server Error` | Fallo de escritura o escritor del archivo en estado de error | `{"message":"No se pudo guardar el envío."}` |

La interfaz confirma el envío solo con `201`. Ante un error de red o del servidor, conserva los valores para que la persona decida cómo continuar. Las dos rutas son independientes y están disponibles sin iniciar sesión.
