<!--
Sync Impact Report
- Versión: plantilla sin ratificar → 1.0.0
- Principios modificados: ninguno. Se establecen cinco principios iniciales.
- Secciones añadidas: Alcance técnico y Revisión de cambios.
- Secciones eliminadas: ninguna.
- TODO pendientes: ninguno.
-->

# Registro y feedback de un taller Constitution

## Core Principles

### I. JavaScript vanilla y Node.js

El frontend DEBE usar JavaScript vanilla, HTML y CSS. El servidor DEBE ejecutarse
en Node.js. Se prohíben los frameworks de frontend.

### II. CSV como única persistencia

La aplicación DEBE persistir los registros y el feedback exclusivamente en archivos CSV.

### III. Escrituras por adición de filas

Toda escritura de datos DEBE agregar filas al final del CSV correspondiente. Las filas
previamente guardadas DEBEN conservarse intactas. Se prohíbe sobrescribir, eliminar
o truncar filas existentes, así como reemplazar un CSV existente para actualizar sus datos.

### IV. Flujos sin autenticación

Los flujos de registro y feedback DEBEN funcionar sin autenticación. Se prohíben
las cuentas de acceso y cualquier requisito de inicio de sesión para usar la aplicación.

### V. Identificadores en camelCase

Las variables, funciones, parámetros y propiedades definidos por el proyecto, así como
los encabezados de las columnas CSV, DEBEN usar `camelCase`.

## Alcance técnico

Esta constitución rige la aplicación de registro y feedback del taller en este repositorio.
El código DEBE acceder a los CSV sin utilizar un ORM.

## Revisión de cambios

Cada revisión de cambios DEBE verificar el cumplimiento de estos principios. Si el cambio
afecta la persistencia, la revisión DEBE comprobar que cada escritura agrega filas y que
el contenido previo del CSV permanece intacto.

## Governance

Las especificaciones, los planes y la implementación DEBEN ajustarse a esta constitución.
Toda enmienda DEBE documentar su motivo y su impacto, y obtener la aprobación de la persona
responsable del repositorio. Cada enmienda aprobada DEBE actualizar la versión y la fecha
de última enmienda. Se incrementa la versión mayor para cambios incompatibles, la menor para
reglas nuevas o ampliaciones sustanciales y el parche para aclaraciones sin cambio normativo.

**Version**: 1.0.0 | **Ratified**: 2026-12-10 | **Last Amended**: 2026-12-10
