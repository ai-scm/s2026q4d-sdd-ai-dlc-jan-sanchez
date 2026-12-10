# Implementation Plan: Registro y feedback de un taller

**Branch**: `main` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

## Summary

Una página sirve los formularios independientes de registro y feedback. Express sirve los archivos estáticos y recibe los dos envíos JSON en el puerto 3000. Node.js valida y agrega una fila al CSV correspondiente con `fs.appendFile` antes de responder con una confirmación.

## Technical Context

| Aspecto | Decisión |
| --- | --- |
| Lenguaje | JavaScript en Node.js 22 o posterior. HTML, CSS y JavaScript vanilla en el navegador, sin paso de compilación. |
| Dependencias directas | Express 5. |
| Persistencia | `data/registrations.csv` y `data/feedback.csv`, escritos exclusivamente con `fs.appendFile`. |
| Pruebas | `node:test` y `node:assert/strict` bajo `tests/`. Puerto efímero y directorio temporal para pruebas HTTP. |
| Plataforma | Un proceso Node.js con acceso de escritura a `data/` y un navegador con soporte de `fetch`. |
| Tipo de proyecto | Aplicación web de un solo taller, servida en el puerto 3000. |
| Rendimiento | La confirmación espera a la escritura. La especificación no fija metas de latencia o capacidad. |
| Alcance | Dos flujos de creación disponibles sin autenticación. El feedback y la asistencia se guardan de forma independiente. |

**Supuesto de planificación** — FR-005 se aplica también cuando se repite el nombre o el correo. Si se decide rechazar duplicados, habrá que revisar la validación y sus pruebas. Las decisiones técnicas y sus motivos constan en [research.md](research.md).

## Constitution Check

La revisión inicial y la revisión del diseño resultaron conformes con la [constitución](../../.specify/memory/constitution.md).

| Principio | Evidencia en el diseño |
| --- | --- |
| JavaScript vanilla y Node.js | Express se usa en el servidor. `public/` contiene HTML, CSS y JavaScript vanilla. |
| CSV como única persistencia y sin ORM | El servidor accede a los dos CSV mediante `node:fs`. |
| Escrituras por adición | Se agrega el encabezado solo a archivos ausentes o vacíos. Una cola por archivo serializa las escrituras. Las pruebas comparan el contenido anterior byte a byte y comprueban el número de registros añadidos. |
| Flujos sin autenticación | Los dos POST son independientes. El feedback funciona sin registro previo. |
| Identificadores en camelCase | Los campos del contrato, encabezados CSV y nombres del código siguen `camelCase`. |

## Project Structure

### Documentation (this feature)

```text
specs/001-registro-feedback-taller/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── http.md
└── quickstart.md
```

### Source Code (repository root)

```text
.
├── package.json
├── package-lock.json
├── server.js
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── data/
│   ├── registrations.csv
│   └── feedback.csv
└── tests/
    └── workshop.test.js
```

`server.js` configura Express, valida los envíos y coordina la escritura. `public/` es la raíz estática. Los CSV se inicializan al arrancar y permanecen fuera de esa raíz y del control de versiones. Las pruebas ejecutan las rutas reales con almacenamiento temporal. El [contrato HTTP](contracts/http.md), el [modelo de datos](data-model.md) y la [guía de validación](quickstart.md) detallan el diseño.
