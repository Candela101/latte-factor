# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

La persona usuaria principal gestiona sus propias finanzas. Cobra una nómina, organiza sus gastos en torno a cada ciclo de cobro y necesita saber cuánto dinero puede utilizar hasta la siguiente nómina sin perder de vista su ahorro.

## Product Purpose

Latte Factor ayuda a entender y mantener al día el dinero disponible durante cada ciclo de nómina. Permite registrar gastos, separar compromisos y ahorro, consultar cuánto queda y seguir tanto el ahorro reservado en el ciclo actual como el ahorro acumulado entre ciclos.

El producto tiene éxito cuando la persona puede responder con rapidez cuánto ha gastado, cuánto puede gastar todavía y cuánto lleva ahorrado, sin convertir el seguimiento cotidiano en una tarea contable compleja.

## Positioning

Latte Factor es una herramienta personal local-first centrada en el ritmo real de la nómina, no en meses naturales ni en una experiencia bancaria. Combina el control diario del gasto con una visión explícita del ahorro reservado y acumulado.

## Operating Context

- El uso gira alrededor de ciclos delimitados por una fecha de inicio y una fecha de fin asociadas a la nómina.
- Al comenzar un ciclo se registran la nómina, los gastos fijos, el ahorro reservado y otros compromisos.
- Durante el ciclo se añaden, revisan, editan y eliminan gastos personales.
- La aplicación debe mostrar el dinero utilizable restante y la evolución del ahorro sin exigir conocimientos financieros.
- La aplicación se utilizará dentro de una red privada.

## Capabilities and Constraints

- Aplicación web en español para una cuenta individual.
- Arquitectura local-first: la experiencia principal debe seguir dependiendo del estado local y no de una conexión bancaria externa.
- Seguimiento de gastos por ciclo de nómina.
- Cálculo del dinero disponible después de gastos, ahorro reservado y compromisos.
- Seguimiento del ahorro reservado del ciclo actual y del ahorro acumulado entre ciclos.
- Gestión de movimientos y categorías, con búsqueda, filtros, orden, edición y eliminación.
- El frontend actual usa datos locales y demostrativos; se añadirá un backend.
- La aplicación estará expuesta únicamente dentro de la red privada.
- La tecnología del backend, la estrategia de sincronización, la persistencia local definitiva y el modelo de autenticación son decisiones abiertas.
- No hay integración bancaria confirmada.

## Brand Commitments

- Nombre: Latte Factor.
- Idioma principal: español.
- Voz cercana, clara y no moralista; evita jerga financiera innecesaria.
- El café funciona como referencia al ritual cotidiano, no como una temática decorativa dominante.

## Evidence on Hand

- El prototipo Angular actual contiene flujos funcionales de configuración del ciclo, dashboard, movimientos, categorías y ajustes.
- Los datos disponibles en el frontend son demostrativos y están identificados como sintéticos.
- No hay todavía datos reales, testimonios, integraciones bancarias ni evidencia de uso que futuros trabajos puedan presentar como reales.

## Product Principles

1. Organizar el dinero alrededor del ciclo real de la nómina.
2. Responder primero cuánto queda, cuánto se ha gastado y cuánto se ha ahorrado.
3. Mantener el control cotidiano sencillo, comprensible y libre de juicio.
4. Conservar una experiencia local-first incluso cuando se incorpore el backend.
5. Diferenciar claramente los datos reales de cualquier contenido demostrativo.
