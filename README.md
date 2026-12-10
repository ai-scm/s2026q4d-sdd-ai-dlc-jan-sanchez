# s2026q4d-sdd-ai-dlc-jan-sanchez
# AI Driven development Life Cycle: Reimagining Software Engineering
De un tiempo para aca la llegada de la IA ha cambiado mucho el panorama de desarrollo, haciendo que utilizando entornos de desarrollo como Amazon Q developer o Kiro se haya aumentado la velocidad, la facilidad de experimentacion y reducir el tiempo de salida al mercado, esto ha hecho que se tenga que hacer una transformacion al uso que le estamos dando a la IA en el software ya que muchos de los metodos de desarrollo que se utilizan actualmente estan enfocados para **humanos** como lo era el Software LifeCycle Development (SDLC), por lo cual aplicar en cierta medida estas metodologias con la IA puede hacer que se retrase y se limite las capacidades de la ia, por lo cual se introduce el Ciclo de desarrollo guiado por IA que es una metodologia para introducir correctamente la IA en el desarrollo de software

Evita utilizar workflows de distintos mecanismos de desarrollos, como un nuevo sistema de desarrollo, refactoring, detectar errores o escalamiento de microservicios, sino que la idea es tener un primer acercamiento utilizando IA realizando con el la planeacion, las subtareas y los niveles de jerarquias

Esta metodologia es inherentemente iterativa permitiendo continuo refinamiento y adaptacion ademas se puede incluir en desarrollos green-field (comenzar un desarrollo) o brown-field (un desarrollo ya existente)
# ¿Como funciona AI-DLC?
La IA se encarga de realizar el plan de desarrollo detallado buscando clarificaciones y nosotros como humanos debemos entender el contexto del negocio y comunicarnos con nuestro equipo para clarificar las dudas, poder encontrar soluciones al problema y tomar decisiones rapidas delegandole todo el desarrollo a la IA
# ¿De que manera se implementa?
La IA crea un plan y realiza preguntas para clarificar la implementacion y solo lo implementa luego de validar con un humano y se repite por cada SDLC para unir la vision del equipo
Entonces tenemos varias fases
## Fases del AI-DLC
- Inception phase: La ia tranforma el objetivo del negocio en requerimientos detallados, historias y unidades a traves de "Mob elaboration" donde el equipo valida las preguntas de la ia y las propuestas
- Construction Phase: El modelo utiliza el contexto validado de la fase de incepcion y propone una arquitectura logica, modelos de dominio, solucion de codigo y tests
- Operation phase: La IA aplica el contexto acumulado de las fases anteriores para manejar la infraestructura como codigo y despliegues con la vigilancia del equipo
![Flujo de las fases del AI-DLC](./Flujo.png)
# Core Framework
## Artefactos
### Intent
Una explicacion de alto nivel del proposito que encapsula lo que se quiere conseguir, ya sea un objetivo de negocio una funcionalidad o un resultado tecnico, es el punto de partida de la IA
### Unit
Una unidad representa un elemento de trabajo cohesivo y auto contenido, diseñado para entregar valor, por ejemplo una idea de negocio puede dividirse en unidades que representan bloques funcionales distintos, analogo a los subdominios en DDD
### Bolt
Esto provoca que se introduzca nueva terminologia como los "bolts" que son ciclos de trabajo mas intensos pero mas cortos medidos por horas o dias como reemplazo de los sprints
Las epicas son cambiadas por unidades de trabajo
Esto para darle mas enfasis a la velocidad y a la entrega continua
### Diseño de dominio
Modela el core de la logica de negocio de una unidad, a partir de las unidades obtenidas se propone un diseño extendiendo la logica del negocio a requerimientos no funcionales utilizando una arquitectura que este acoplada al problema creando ADRs (Architecture design records) para validacion por los desarrolladores, luego de validados los implementa
### Deployment units
Artefactos que se encargan de los contenedores, configuraciones y componentes de infraestructura que son testeados para realizar una aprobacion de funcionalidades

### PRFAQ (Opcional)
Aunque el PRFAQ (Press Release + Frequently Asked Questions) el cual es un documento que surge de la metodologia Working backwards que es imaginar el producto ya desarrollado, en el cual se responden preguntas frecuentes y se redacta un comunicado como si el proyecto ya estuviera completo
Entonces es util para darle mas contexto a la IA de que es lo que queremos conseguir pero es opcional ya que es unicamente para dar contexto y corregir cambios pequeños o realizar cambios menores al proyectos puede hacer que no sea necesario volver a crear este documento

# Tipos de proyectos para utilizar AI-DLC
## Green-field
El green field se refiere a los proyectos en los que no se tiene ninguna base desarrollada y es un proyecto completamente nuevo, el AI-DLC que se utiliza se basa principalmente en ir obteniendo funcionalidades y productos de valor para el usuario 
## Brown-field
El brown field se refiere a proyectos que ya tienen una base desarrollada y hay que implementar mas funcionalidades sin necesidad de cambiar funcionalidades existentes o sin afectarlas, aqui el AI-DLC sirve para realizar una ingenieria inversa al proyecto en cuestion para obtener el modelo de dominio con el cual esta construido y poder darle mas indicaciones a la IA de que es lo que se va a implementar sin afectar lo existente
# Beneficios de AI-DLC
- Velocidad: La ia acelera el proceso de desarrollo ya que reduce utilizando las historias, los requerimientos y los diseños en implementaciones rapidas que ayudan a terminar tareas en horas o dias
- Innovacion: Gracias a la velocidad aumenta el tiempo y la inversion a la innovacion
- Calidad: Con clarificacion continua el equipo puede construir lo que tiene en mente ya que esta mas alineado con los objetivos del negocio que le brinde el equipo
- Responsividad del mercado: Ayuda a responder las demandas del mercado con mas velocidad utilizando los feedbacks de los usuarios
- Experiencia del desarrollador: Transforma las tareas del desarrollador de realizar tareas rutinarias de codigo resolver problemas criticos reduciendo la carga cognitiva de las tareas repetitivas

# BDD, SDD, TDD y AI-DLC: qué son y cuándo utilizarlos
Estas prácticas y metodologías pueden complementarse; no es necesario elegir solo una. BDD, SDD y TDD ayudan a definir y validar el software desde distintos ángulos, mientras que AI-DLC organiza el ciclo de desarrollo con participación de la IA y validación humana.

| Enfoque | ¿Qué es? | ¿Cuándo utilizarlo? |
| --- | --- | --- |
| **BDD (Behavior-Driven Development)** | Desarrollo guiado por el comportamiento. Describe requisitos con ejemplos comprensibles para negocio, desarrollo y pruebas, a menudo usando escenarios *Given/When/Then*. | Cuando hay que alinear al equipo sobre reglas de negocio, comportamientos esperados y criterios de aceptación. |
| **SDD (Spec-Driven Development)** | Desarrollo guiado por especificaciones. Se acuerdan requisitos y una especificación explícita antes de implementar; esta sirve como referencia para personas y herramientas. | Cuando el alcance, las interfaces o las restricciones deben quedar claros y trazables antes de construir, especialmente si se delega trabajo a agentes de IA. |
| **TDD (Test-Driven Development)** | Desarrollo guiado por pruebas: se escribe una prueba que falla, se implementa lo mínimo para hacerla pasar y luego se refactoriza. | Cuando se necesita feedback rápido y regresiones controladas, por ejemplo en lógica de dominio, algoritmos o código con requisitos verificables. |
| **AI-DLC (AI-Driven Development Life Cycle)** | Ciclo de desarrollo guiado por IA: la IA elabora planes y propuestas, mientras el equipo aporta contexto, resuelve dudas y valida antes de implementar. Es iterativo e incluye inception, construction y operation. | Cuando se quiere incorporar IA a la planificación, construcción y operación, tanto en proyectos green-field como brown-field, manteniendo revisión humana. |

**En conjunto:** SDD puede aportar la especificación, BDD convertir comportamientos clave en ejemplos compartidos y TDD guiar su implementación con pruebas. AI-DLC puede coordinar ese trabajo de extremo a extremo; la combinación depende del problema y del nivel de riesgo.
