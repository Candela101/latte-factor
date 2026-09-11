# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

El usuario principal es una persona hispanohablante que quiere entender y controlar sus gastos cotidianos de forma tranquila, clara y con poca friccion. El producto esta pensado para uso domestico y personal, no para equipos, empresas ni asesores financieros.

## Product Purpose

Latte Factor permite registrar ingresos y gastos y entender como evoluciona el dinero desde la ultima nomina. Su objetivo es reducir el esfuerzo y la tension del seguimiento financiero cotidiano, mostrando primero cuanto se ha gastado, si el ritmo es razonable y que categorias explican ese gasto.

El producto tiene exito cuando el usuario puede mantener el habito de registrar movimientos y comprender su situacion de un vistazo, sin convertir la gestion personal en contabilidad compleja.

## Positioning

Latte Factor organiza la lectura del gasto alrededor del ciclo real de ingresos del usuario —especialmente desde la ultima nomina— en lugar de limitarse al mes natural. Combina ese enfoque con privacidad, simplicidad y control personal de la infraestructura, sin depender de integraciones bancarias ni servicios cloud de terceros.

## Operating Context

- Aplicacion web para uso domestico y personal.
- Backend propio desplegado en un home lab casero.
- Uso frecuente y breve para registrar movimientos y revisar el ritmo de gasto.
- Interfaz y contenido principal en espanol.
- El ciclo de referencia comienza con la ultima nomina o ingreso recurrente relevante.

## Capabilities and Constraints

Capacidades previstas en el borrador de requisitos, pendientes de concretar mediante especificaciones:

- Crear, consultar, editar y eliminar gastos manuales.
- Gestionar categorias de gasto, incluyendo categorias predefinidas.
- Gestionar ingresos recurrentes y el saldo actual.
- Visualizar gastos e ingresos por categoria y aplicar filtros combinados.
- Importar y exportar datos en CSV.

Restricciones y decisiones confirmadas:

- El sistema tendra frontend y backend propios.
- El despliegue objetivo es un home lab casero para uso personal.
- No se contempla como dependencia central la conexion con bancos ni un servicio cloud de terceros.

Decisiones abiertas:

- Modelo de acceso y autenticacion dentro o fuera de la red domestica.
- Persistencia definitiva, copias de seguridad y recuperacion de datos.
- Alcance exacto de los filtros, comparativas y analisis.
- Formato de importacion y exportacion CSV y politica ante conflictos.

## Brand Commitments

- Nombre: Latte Factor.
- Idioma principal: espanol.
- Voz cercana, clara y sin juicios ni jerga financiera innecesaria.
- La aplicacion debe ayudar a entender el dinero sin culpabilizar al usuario.

## Evidence on Hand

- [`REQUIREMENTS-DRAFT.md`](REQUIREMENTS-DRAFT.md): borrador inicial de capacidades.
- [`README.md`](README.md): estructura del monorepo y stack previsto.
- [`frontend/DESIGN-GUIDE.md`](frontend/DESIGN-GUIDE.md): principios de producto, voz, accesibilidad base y direccion de interfaz existentes.
- [`frontend/DESIGN.md`](frontend/DESIGN.md): sistema visual documentado para el frontend.
- [`frontend/design-poc.html`](frontend/design-poc.html): prueba de concepto visual.
- [`frontend/latte-factor`](frontend/latte-factor): scaffold Angular existente; todavia no implementa las funciones del producto.

No hay testimonios, clientes, estudios de caso, metricas de uso ni integraciones bancarias que puedan presentarse como evidencia.

## Product Principles

1. **Seguir el ciclo financiero real.** Priorizar la lectura desde la ultima nomina o ingreso relevante sobre convenciones de calendario menos utiles.
2. **Entender antes que contabilizar.** Mostrar primero la informacion que ayuda a interpretar el gasto y tomar una decision sencilla.
3. **Hacer sostenible el habito.** Reducir la friccion de registrar y revisar movimientos para que el seguimiento cotidiano no se abandone.
4. **Privacidad bajo control personal.** Mantener los datos y la infraestructura bajo control del usuario en su entorno domestico.
5. **Informar sin juzgar.** Explicar cambios y patrones con lenguaje calmado, concreto y no moralista.

## Accessibility & Inclusion

Aplicar como base navegacion por teclado, foco visible, contraste suficiente, objetivos tactiles adecuados y graficas que no dependan exclusivamente del color. No se ha establecido todavia un estandar formal ni necesidades de accesibilidad adicionales.
