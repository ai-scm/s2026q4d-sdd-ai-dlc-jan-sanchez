# Modelo de datos

## Registro de asistencia

Archivo `data/registrations.csv`. Encabezado en orden: `name,email,role`.

| Campo | Tipo | Validación |
| --- | --- | --- |
| `name` | Texto obligatorio | Se recortan los espacios al inicio y al final. Debe quedar al menos un carácter. |
| `email` | Texto opcional | Se recortan los extremos. Si queda un valor, se comprueba su formato de correo. |
| `role` | Texto libre opcional | Un valor ausente o compuesto solo por espacios se guarda vacío. |

El nombre y el correo son datos descriptivos. Cada envío válido crea una fila aunque se repitan.

## Feedback del taller

Archivo `data/feedback.csv`. Encabezado en orden: `rating,comment`.

| Campo | Tipo | Validación |
| --- | --- | --- |
| `rating` | Entero obligatorio | Debe ser 1, 2, 3, 4 o 5. |
| `comment` | Texto libre opcional | Admite acentos, comas, comillas y líneas múltiples. Un valor ausente o compuesto solo por espacios se guarda vacío. |

El feedback es independiente del registro. Su CSV contiene únicamente la calificación y el comentario.

## Ciclo de vida y formato

1. Se validan los datos. Un envío inválido termina antes de acceder al escritor CSV.
2. Se serializa el envío válido como un registro CSV. Los opcionales ausentes se representan como celdas vacías.
3. `fs.appendFile` agrega el registro al archivo correspondiente. La aplicación confirma el envío cuando termina la operación sin error.
4. Las entradas guardadas permanecen intactas. Los dos archivos son de uso del servidor y usan UTF-8, comas y CRLF. El detalle de escape y los límites de recuperación se describen en [research.md](research.md).
