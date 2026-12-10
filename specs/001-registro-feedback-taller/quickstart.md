# Guía de validación local

Ejecutar desde la raíz del repositorio cuando esté implementada la aplicación. Se requiere Node.js 22 o posterior, npm y un navegador.

```sh
npm ci
npm test
npm start
```

`npm test` ejecutará `node --test` con un puerto efímero y archivos CSV temporales. `npm start` ejecutará `node server.js` en el puerto 3000. Abrir [la aplicación local](http://localhost:3000).

## Escenarios

| Acción | Resultado esperado |
| --- | --- |
| Enviar feedback con calificación 1 antes de registrar asistencia | Aparece la confirmación. El CSV de feedback contiene una fila de datos con comentario vacío. |
| Registrar a una persona solo con su nombre y después enviar otro registro con nombre, correo y rol | Se confirman ambos registros y se conservan ambas entradas. El primero tiene dos celdas opcionales vacías. |
| Repetir el segundo registro con el mismo correo | Se confirma y se agrega una fila. |
| Enviar una calificación de 5 con un comentario que contenga una coma, comillas y un salto de línea | Aparece la confirmación. Un lector CSV recupera los valores en un solo registro, sin datos de asistencia. |
| Probar un nombre vacío, un correo mal formado, una calificación ausente, 0, 6 y 3,5 | Aparece un mensaje que identifica el problema. Los envíos inválidos no agregan filas. |
| Reiniciar el servidor y enviar un registro válido | Cada CSV conserva su encabezado único y sus registros previos. El nuevo registro queda al final del archivo correspondiente. |

Las pruebas de integración también cubrirán envíos simultáneos al mismo CSV, un fallo controlado de escritura sin confirmación de éxito y la ausencia de acceso HTTP a `data/`. Ver [contrato HTTP](contracts/http.md) y [modelo de datos](data-model.md) para las comprobaciones exactas.
