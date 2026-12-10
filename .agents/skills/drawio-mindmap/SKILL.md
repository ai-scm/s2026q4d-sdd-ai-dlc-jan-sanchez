---
name: drawio-mindmap
description: Convierte apuntes, resúmenes, texto o documentos en mapas mentales editables de Draw.io (diagrams.net). Usar al solicitar un mapa mental, una visualización jerárquica de conceptos, o un archivo .drawio a partir de una lectura o comparación de metodologías. Genera XML nativo mediante un script local, sin APIs ni dependencias externas.
---

# Mapas mentales en Draw.io

## Flujo

1. Leer el texto o archivo indicado por el usuario. Si no está disponible, pedir su ubicación o contenido. No sustituir un resumen existente por una investigación nueva salvo petición explícita.
2. Identificar el tema central, entre 3 y 8 ramas principales y entre 2 y 5 conceptos breves por rama (ajustar si el material exige menos). Mantener el idioma y los términos técnicos de la fuente. Evitar duplicados y afirmaciones no sustentadas. Si se comparan alternativas, representar sus diferencias y cuándo usar cada una, siempre que el texto lo permita.
3. Crear un archivo JSON UTF-8 en el directorio de salida con este esquema (ejemplo ilustrativo):

```json
{
  "title": "Tema central",
  "branches": [
    {"label": "Concepto principal", "children": ["Idea breve", "Otra idea"]},
    {"label": "Aplicaciones", "children": ["Caso de uso"]}
  ]
}
```

4. Ejecutar el script `scripts/generate_mindmap.py` de esta skill usando su ruta real, no una ruta relativa al repositorio si el script está instalado en otro directorio. Ejemplo: `python3 /ruta/a/drawio-mindmap/scripts/generate_mindmap.py mapa.json mapa.drawio`. Usar `docs/diagrams/` como directorio predeterminado si existe un proyecto; respetar cualquier ruta de salida solicitada. No sobrescribir archivos existentes sin autorización.
5. Verificar que se generó el `.drawio`, que el XML es válido y que contiene todos los nodos y sus conexiones. El script valida la estructura de entrada y crea XML no comprimido de diagrams.net. Si Draw.io está disponible, abrir o exportar una vista previa para comprobar legibilidad; no afirmar que se verificó visualmente si no fue posible.
6. Entregar rutas del `.drawio` y del JSON que permite regenerarlo. Indicar cómo abrir el diagrama en diagrams.net. Mantener cada concepto editable; no sustituir el archivo por una imagen o Mermaid. No modificar el resumen original.

## Criterios visuales

- Un concepto central, ramas a ambos lados y hojas conectadas a su rama.
- Etiquetas concisas, sin párrafos largos; máximo 100 caracteres por etiqueta y 8 ramas.
- Colores distintos por rama, conexiones visibles y espacio para evitar solapamientos.
- Si la fuente es extensa, priorizar las ideas centrales o generar mapas separados cuando el usuario lo solicite.
