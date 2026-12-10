# Feature Specification: Registro y feedback de un taller

**Feature Branch**: `main`

**Created**: 2026-12-10

**Status**: Draft

**Input**: Una persona registra su asistencia con su nombre, correo electrónico y rol opcionales, y puede calificar el taller del 1 al 5 con un comentario opcional. El inicio de sesión, la edición, el borrado y la vinculación del feedback con asistentes quedan fuera del alcance.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar la asistencia (Priority: P1)

Como asistente, quiero registrar mi asistencia con mi nombre para que la organización pueda llevar constancia del registro. Puedo indicar mi correo electrónico y mi rol si lo deseo.

**Why this priority** — Es el flujo principal para registrar la asistencia al taller.

**Independent Test** — Enviar un registro con solo el nombre y comprobar que se guarda y se confirma.

**Acceptance Scenarios**

1. **Dado** el formulario de registro, **cuando** envío un nombre y dejo el correo y el rol en blanco, **entonces** se guarda el registro y veo una confirmación.
2. **Dado** el formulario de registro, **cuando** envío un nombre con un correo válido y un rol, **entonces** se guardan los tres valores y veo una confirmación.
3. **Dado** el formulario de registro, **cuando** envío un nombre vacío o compuesto solo por espacios, **entonces** veo un mensaje que indica que el nombre es obligatorio y el envío no genera un registro.
4. **Dado** un nombre válido, **cuando** envío un correo con formato inválido, **entonces** veo un mensaje que identifica el problema y el envío no genera un registro.
5. **Dado** un registro guardado, **cuando** otra persona envía un registro válido, **entonces** se guarda una entrada adicional y el registro anterior conserva sus datos.

### User Story 2 - Calificar el taller (Priority: P2)

Como participante, quiero calificar el taller del 1 al 5 y añadir un comentario si lo deseo para compartir mi experiencia con la organización.

**Why this priority** — Recoge opiniones sobre el taller y aporta valor de forma independiente del registro.

**Independent Test** — Abrir el formulario de feedback sin un registro previo, enviar una calificación y comprobar que se guarda y se confirma.

**Acceptance Scenarios**

1. **Dado** que no he registrado mi asistencia, **cuando** envío una calificación de 1 sin comentario, **entonces** se guarda la calificación, veo una confirmación y el feedback queda sin vínculo con un asistente.
2. **Dado** que ya registré mi asistencia, **cuando** envío una calificación de 5 con un comentario, **entonces** se guardan la calificación y el comentario, veo una confirmación y el feedback queda sin vínculo con mi registro.
3. **Dado** el formulario de feedback, **cuando** intento enviarlo sin calificación o con un valor fuera de la escala, **entonces** veo un mensaje que indica que se requiere un entero del 1 al 5 y el envío no genera feedback.
4. **Dado** un feedback guardado, **cuando** se envía otra calificación válida, **entonces** se guarda una entrada adicional y el feedback anterior conserva sus datos.

### Edge Cases

- El correo electrónico y el rol son opcionales de forma independiente. Se acepta un nombre con solo uno de esos campos.
- Se rechazan calificaciones fraccionarias como 3,5 y valores fuera de la escala como 0 o 6.
- Si un envío no se puede guardar, la aplicación informa del fallo y evita mostrar una confirmación de éxito.
- Una vez confirmado un envío, el flujo termina. La interfaz carece de acciones para editar o borrar el envío.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — La aplicación DEBE permitir registrar la asistencia con un nombre obligatorio y campos de correo electrónico y rol opcionales.
- **FR-002** — La aplicación DEBE rechazar el registro si el nombre está vacío o contiene solo espacios, o si se proporciona un correo electrónico con formato inválido. El mensaje DEBE identificar el campo que requiere corrección.
- **FR-003** — La aplicación DEBE aceptar feedback con cualquiera de las cinco calificaciones enteras de 1 a 5. El comentario DEBE ser opcional.
- **FR-004** — La aplicación DEBE rechazar el feedback sin calificación, con calificación fraccionaria o con un valor fuera del rango. El mensaje DEBE indicar los valores permitidos.
- **FR-005** — La aplicación DEBE guardar cada envío válido como una nueva entrada y preservar las entradas previas. La confirmación DEBE aparecer tras guardar el envío. Ante un fallo de guardado, la aplicación DEBE informar del fallo.
- **FR-006** — La aplicación DEBE permitir completar ambos flujos sin iniciar sesión. El feedback DEBE poder enviarse sin registro previo y guardarse sin vínculo con un asistente.
- **FR-007** — Los flujos disponibles DEBEN limitarse a la creación de registros y feedback. La edición y el borrado de envíos quedan fuera del alcance.

### Key Entities *(include if feature involves data)*

- **Registro de asistencia** — Constancia de asistencia con nombre, correo electrónico opcional y rol opcional.
- **Feedback del taller** — Calificación entera de 1 a 5 con comentario opcional. Es independiente de los registros de asistencia.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Los cuatro casos de registro válido con nombre (solo, con correo, con rol o con ambos) terminan con confirmación y una nueva entrada.
- **SC-002** — Las cinco calificaciones se pueden enviar con y sin comentario. Los diez casos terminan con confirmación y feedback sin vínculo con un asistente, incluso cuando la persona ya registró su asistencia.
- **SC-003** — En una prueba de uso, al menos 4 de 5 participantes completan el registro y el feedback en el primer intento y sin ayuda.
- **SC-004** — Los casos de nombre ausente o en blanco, correo mal formado y calificación ausente, fraccionaria o fuera de rango muestran un mensaje sobre el dato inválido y generan cero entradas.

## Assumptions

- La aplicación se usa para un solo taller.
- El rol es texto libre. Si se proporciona un correo electrónico, se comprueba su formato.
- La calificación es una escala discreta de cinco opciones enteras.
- Se usa una confirmación visible en cada flujo para comunicar que el envío se guardó.
