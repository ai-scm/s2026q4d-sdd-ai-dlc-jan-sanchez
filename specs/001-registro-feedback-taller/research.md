# Investigación técnica

## Servidor y pruebas

- **Decisión** — Usar Node.js 22 o posterior, Express 5 como única dependencia directa y `node:test` para pruebas de integración. Servir `public/` con `express.static` y analizar JSON en los dos endpoints de envío.
- **Motivo** — Node.js 22 está disponible en el entorno. Express aporta el enrutamiento y el servicio de archivos estáticos. El ejecutor de pruebas de Node permite verificar HTTP y CSV en un directorio temporal. [Express 5](https://expressjs.com/en/5x/api/express/), [node:test](https://nodejs.org/docs/latest-v22.x/api/test.html)
- **Alternativas consideradas** — Un servidor con `node:http` necesitaría implementar enrutamiento y servicio estático. Un ejecutor de pruebas externo añadiría otra dependencia.

## Interfaz del taller

- **Decisión** — Una página HTML con dos formularios independientes, CSS y JavaScript nativo. Los formularios hacen envíos JSON al mismo origen con `fetch`.
- **Motivo** — Express puede servir los archivos directamente. La interfaz comprueba el estado HTTP antes de confirmar el envío y conserva los datos del formulario ante un error. [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- **Alternativas consideradas** — Un POST HTML tradicional requeriría gestionar una navegación o una respuesta HTML por envío.

## Escritor CSV

- **Decisión** — Un proceso escritor con una cola independiente por archivo. Inicializar archivos ausentes o vacíos con su encabezado antes de escuchar. Encolar cada fila completa y escribirla con `fs.appendFile`.
- **Motivo** — Node.js no sincroniza las modificaciones concurrentes de un mismo archivo. La cola evita que el proceso inicie dos escrituras simultáneas en el mismo CSV. La respuesta de éxito se envía cuando termina la escritura. [Operaciones de archivos de Node.js](https://nodejs.org/docs/latest-v22.x/api/fs.html#callback-api), [fs.appendFile](https://nodejs.org/docs/latest-v22.x/api/fs.html#fsappendfilepath-data-options-callback)
- **Alternativas consideradas** — Reescribir el archivo completo contraviene la constitución. Una coordinación entre procesos no es necesaria para una instancia del taller.
- **Límite** — Un error de escritura puede dejar bytes parciales. Ante un error de `fs.appendFile`, se informa el fallo, se detienen las escrituras a ese CSV durante la ejecución y se requiere inspeccionarlo antes de reanudar el servicio. El otro CSV conserva su cola. La aplicación no reintenta ni trunca archivos.

## Formato y envíos repetidos

- **Decisión** — Usar CSV UTF-8 con encabezado, coma y CRLF al final de cada registro. Los campos que contienen comas, comillas o saltos de línea se encierran entre comillas dobles y las comillas internas se duplican. [RFC 4180, sección 2](https://www.rfc-editor.org/rfc/rfc4180.html#section-2)
- **Motivo** — El feedback puede contener puntuación y varias líneas. Cada envío válido se agrega como una entrada, siguiendo FR-005. El nombre y el correo pueden repetirse. Esta interpretación sirve de supuesto de planificación.
- **Alternativas consideradas** — Deduplicar por correo aplicaría una regla distinta cuando se omite el correo y requeriría consultar entradas anteriores. Separar por comas sin escape perdería la estructura de algunos comentarios.
