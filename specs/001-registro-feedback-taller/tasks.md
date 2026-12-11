---
description: "Tareas de implementación para el registro y feedback del taller"
---

# Tasks: Registro y feedback de un taller

**Documentos** — [Especificación](spec.md), [plan](plan.md), [modelo de datos](data-model.md), [contrato HTTP](contracts/http.md), [investigación](research.md) y [guía de validación](quickstart.md).

**Formato** — `[ID] [P?] [US?] descripción`. `[P]` indica una tarea que puede ejecutarse en paralelo cuando se cumplen sus dependencias. Las rutas de código son relativas a la raíz del repositorio.

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Configurar Node.js 22 o posterior y Express 5 en `package.json`, generar `package-lock.json` y definir `npm start` con `node server.js` y `npm test` con `node --test`.
- [X] T002 [P] Agregar a `.gitignore` las exclusiones de `node_modules/` y de los CSV de ejecución bajo `data/`.
- [X] T003 [P] Crear en `public/styles.css` los estilos compartidos de los formularios, sus controles y sus mensajes de estado.

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T004 Crear la aplicación Express en `server.js`, servir solo `public/` como raíz estática en el puerto 3000 y configurar las respuestas JSON comunes para cuerpos malformados, demasiado grandes o de tipo de contenido no admitido según `specs/001-registro-feedback-taller/contracts/http.md`. Permitir iniciar la misma aplicación con puerto efímero y directorio de datos temporal en las pruebas.
- [X] T005 Implementar en `server.js` el escritor compartido de `data/registrations.csv` y `data/feedback.csv`. Antes de escuchar, crear `data/` si hace falta y agregar cada encabezado solo si su CSV está ausente o vacío. Serializar registros en UTF-8 con escape y CRLF según el modelo. Usar una cola por archivo y una llamada a `fs.appendFile` por registro. Ante un error, detener la cola afectada, propagar el fallo y mantener disponible el otro escritor, según `specs/001-registro-feedback-taller/research.md`.

**Punto de control** — El servidor y el escritor están listos para conectar cualquiera de las dos historias.

## Phase 3: User Story 1 - Registrar la asistencia (Priority: P1) 🎯 MVP

**Objetivo** — Registrar asistencia y confirmar el guardado.

**Validación independiente** — Enviar un registro con solo el nombre. Debe aparecer una confirmación y agregarse una fila a `data/registrations.csv` con dos celdas opcionales vacías.

- [X] T006 [US1] Preparar en `tests/workshop.test.js` las pruebas de `POST /api/registrations` con puerto efímero y CSV temporales. Cubrir las cuatro combinaciones válidas de SC-001, las entradas de registro inválidas de SC-004 y la conservación de filas anteriores al repetir un correo conforme al supuesto del plan.
- [X] T007 [P] [US1] Implementar `POST /api/registrations` en `server.js`. Aplicar `Registro de asistencia.name`, `Registro de asistencia.email` y `Registro de asistencia.role` según `specs/001-registro-feedback-taller/data-model.md`. Rechazar campos ajenos al contrato y responder con `201` solo al completarse la escritura en `data/registrations.csv`.
- [X] T008 [P] [US1] Implementar el formulario de registro en `public/index.html` y su envío a `POST /api/registrations` en `public/app.js`. Mostrar campos obligatorios y opcionales y los mensajes del contrato. Confirmar con `201` y conservar los valores ante un error.

## Phase 4: User Story 2 - Calificar el taller (Priority: P2)

**Objetivo** — Recibir una calificación y un comentario opcional de forma independiente del registro.

**Validación independiente** — Enviar una calificación sin registro previo. Debe aparecer una confirmación y agregarse una fila a `data/feedback.csv` sin datos de asistencia.

- [X] T009 [US2] Preparar en `tests/workshop.test.js` las pruebas de `POST /api/feedback` con CSV temporales. Cubrir las diez combinaciones de SC-002, con y sin registro previo, y los casos de calificación inválida de SC-004. Comprobar el escape de comentarios multilínea y el rechazo de campos de asistencia.
- [X] T010 [P] [US2] Implementar `POST /api/feedback` en `server.js`. Aplicar `Feedback del taller.rating` y `Feedback del taller.comment` según `specs/001-registro-feedback-taller/data-model.md`. Validar el contrato sin consultar los registros de asistencia. Responder con `201` solo al completarse la escritura en `data/feedback.csv`.
- [X] T011 [P] [US2] Incorporar el formulario de feedback en `public/index.html` y su envío a `POST /api/feedback` en `public/app.js`. Mostrar la escala, indicar que el comentario es opcional y presentar la confirmación o el error en el propio formulario. Conservar los valores ante un error.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T012 Completar en `tests/workshop.test.js` la verificación de ambos endpoints con cuerpos HTTP inválidos y fallos de escritura controlados. Comprobar que el CSV afectado queda detenido y el otro sigue disponible, que las escrituras simultáneas agregan registros sin alterar el contenido previo, que reiniciar conserva un encabezado por archivo y que los CSV de `data/` quedan fuera del acceso HTTP. Verificar que la API solo expone operaciones de creación para ambos flujos.
- [X] T013 Ejecutar `npm test` y los recorridos de navegador en `specs/001-registro-feedback-taller/quickstart.md`. Comprobar las confirmaciones, los mensajes de error y la independencia de los dos formularios.

## Dependencies & Execution Order

- T001 a T003 preparan la base. T004 y T005 se ejecutan en secuencia porque ambos editan `server.js`.
- US1 y US2 dependen de la base común. Cada historia puede ejecutarse por separado con sus pruebas. Si se construyen ambas, coordinar las ediciones de los archivos que comparten.
- Preparar T006 antes de T007 y T008, y T009 antes de T010 y T011. T012 y T013 requieren ambas historias. Ejecutar T013 después de T012.

## Parallel Example: User Story 1

Tras T006, ejecutar T007 en `server.js` y T008 en `public/` en paralelo usando el contrato HTTP.

## Parallel Example: User Story 2

Tras T009, ejecutar T010 en `server.js` y T011 en `public/` en paralelo usando el contrato HTTP.

## Implementation Strategy

### MVP First

Completar la base compartida y US1. Validar el registro con solo el nombre antes de dar por listo el MVP.

### Incremental Delivery

Agregar US2 y validarla sin registro previo. Ejecutar después la validación conjunta. SC-003 se comprueba en una prueba de uso con cinco participantes conforme a la especificación.
