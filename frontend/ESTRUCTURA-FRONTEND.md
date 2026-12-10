# Estructura del frontend de Latte Factor

La aplicación Angular vive en `frontend/latte-factor/`. Usa Angular 22, TypeScript, componentes standalone, Signals para el estado reactivo, RxJS para eventos y cambios de formularios, SCSS para los estilos y Lucide para los iconos. El inventario recorre los archivos versionados y explica para qué sirven las carpetas generadas.

## Mapa de carpetas

```text
frontend/
└── latte-factor/               Proyecto Angular y configuración
    ├── .vscode/                 Tareas e integración con el editor
    ├── public/                  Recursos estáticos que se copian al compilar
    └── src/                     Código fuente de la aplicación
        ├── styles/              Variables de diseño y estilos globales
        └── app/
            ├── core/            Datos, modelos, servicios y reglas de negocio
            ├── features/        Pantallas y sus componentes específicos
            ├── layouts/         Marco general, cabecera y navegación
            └── shared/          Componentes y utilidades reutilizables
```

## Arranque, navegación y datos

1. [`src/index.html`](src/index.html) contiene `<app-root>`. [`src/main.ts`](src/main.ts) arranca Angular con `App` y `appConfig`. `App` monta el layout `AppShellComponent`.
2. El layout inicializa `FinanceStore` con los parámetros de la URL. En modo personal, el primer acceso muestra la configuración inicial. Con `?demo=1`, la aplicación carga el estado de demostración y usa datos sintéticos si todavía no hay una copia guardada.
3. Después de la configuración, el layout elige la pantalla a partir del fragmento de URL. Las secciones son `#inicio`, `#movimientos`, `#categorias` y `#ajustes`. `AppShellComponent` administra el historial y conserva `?demo=1` al navegar. La tabla de rutas de Angular está vacía.
4. Las pantallas leen signals de `FinanceStore`. Al añadir un gasto, por ejemplo, el diálogo valida el formulario y emite un borrador, el layout llama a `saveExpense()` y el estado compartido recalcula los resúmenes afectados.
5. `FinancePersistenceService` guarda una copia versionada en el `localStorage` del navegador. Los modos personal y demo usan claves distintas. Si el almacenamiento está bloqueado, la aplicación puede seguir funcionando en memoria.

## Archivos de la raíz

| Archivo | Función |
| --- | --- |
| [`frontend/AGENTS.md`](../AGENTS.md) | Convenciones de organización, código y commits para este frontend. |
| [`frontend/PRODUCT.md`](../PRODUCT.md) | Contexto de producto, público, propósito y alcance. |
| [`frontend/DESIGN.md`](../DESIGN.md) | Especificación visual de Linen Press. Describe colores, tipografía, espaciado y componentes. |
| [`frontend/DESIGN-GUIDE.md`](../DESIGN-GUIDE.md) | Guía general de diseño, interacción, tono y accesibilidad. |
| [`frontend/design-poc.html`](../design-poc.html) | Prototipo visual independiente del proyecto Angular. |

## Configuración de `latte-factor/`

| Archivo | Función |
| --- | --- |
| [`README.md`](README.md) | Instrucciones básicas de Angular CLI para empezar, compilar y ejecutar pruebas. |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Nota de arquitectura sobre composición, estado y convenciones. La persistencia actual se documenta en esta guía. |
| [`angular.json`](angular.json) | Configura la compilación, el servidor de desarrollo, las pruebas, el SCSS global, los recursos de `public/` y los límites de tamaño de producción. |
| [`package.json`](package.json) | Declara dependencias y scripts de npm, entre ellos `start`, `build`, `watch` y `test`. |
| [`package-lock.json`](package-lock.json) | Fija el árbol de dependencias para que npm pueda reproducir la instalación. |
| [`tsconfig.json`](tsconfig.json) | Opciones base de TypeScript y del compilador de plantillas de Angular. |
| [`tsconfig.app.json`](tsconfig.app.json) | Extiende la configuración base para compilar la aplicación. |
| [`tsconfig.spec.json`](tsconfig.spec.json) | Extiende la configuración base para compilar los archivos de prueba. |
| [`.editorconfig`](.editorconfig) | Reglas de edición como codificación, sangría y salto de línea final. |
| [`.prettierrc`](.prettierrc) | Preferencias de formato para Prettier, incluido el parser de plantillas Angular. |
| [`.gitignore`](.gitignore) | Excluye dependencias, resultados de compilación, cachés y otros archivos locales de Git. |
| [`.vscode/extensions.json`](.vscode/extensions.json) | Recomienda la extensión Angular Language Service. |
| [`.vscode/tasks.json`](.vscode/tasks.json) | Declara tareas del editor para lanzar `npm start` y `npm test`. |
| [`.vscode/launch.json`](.vscode/launch.json) | Declara configuraciones de depuración de VS Code para el servidor y las pruebas. |
| [`.vscode/mcp.json`](.vscode/mcp.json) | Configura el servidor MCP de Angular CLI para el editor. |
| [`public/favicon.ico`](public/favicon.ico) | Icono de la pestaña del navegador. Angular lo copia a la salida de compilación. |

En una copia de trabajo pueden aparecer `node_modules/` (dependencias instaladas), `.angular/cache/` (caché de Angular CLI), `dist/` (compilación) y `.impeccable/` (configuración, caché y artefactos locales de revisión de diseño). Los archivos `.DS_Store` son metadatos de macOS.

## `src/` y componente raíz

| Archivo | Función |
| --- | --- |
| [`src/index.html`](src/index.html) | Documento HTML inicial. Declara el idioma, las fuentes, el favicon, los metadatos y el nodo donde se monta Angular. |
| [`src/main.ts`](src/main.ts) | Punto de entrada. Invoca `bootstrapApplication(App, appConfig)`. |
| [`src/styles.scss`](src/styles.scss) | Punto de entrada de los estilos globales. Carga los dos parciales SCSS de `src/styles/`. |
| [`src/styles/_tokens.scss`](src/styles/_tokens.scss) | Variables CSS del sistema visual para colores, tipografía, dimensiones y otros valores compartidos. |
| [`src/styles/_primitives.scss`](src/styles/_primitives.scss) | Estilos base y clases compartidas para controles, animaciones, accesibilidad y diseño adaptable. |
| [`src/app/app.ts`](src/app/app.ts) | Define el componente raíz standalone y registra el layout que usa su plantilla. |
| [`src/app/app.html`](src/app/app.html) | Plantilla del componente raíz. Renderiza `<app-shell>`. |
| [`src/app/app.scss`](src/app/app.scss) | Hace que el elemento raíz ocupe un bloque. |
| [`src/app/app.config.ts`](src/app/app.config.ts) | Registra los proveedores de Angular para el router y los listeners globales de errores del navegador. |
| [`src/app/app.routes.ts`](src/app/app.routes.ts) | Exporta la tabla de rutas de Angular. Actualmente contiene un array vacío. |
| [`src/app/app.spec.ts`](src/app/app.spec.ts) | Pruebas de integración de configuración inicial, navegación, gastos, filtros, categorías, ajustes, foco y notificaciones. |

## `src/app/core/`

Código compartido del dominio financiero. `data/` aporta los datos iniciales, `models/` define los contratos, `services/` mantiene el estado y `utils/` reúne las reglas y cálculos.

| Archivo | Función |
| --- | --- |
| [`data/demo.data.ts`](src/app/core/data/demo.data.ts) | Define el ciclo y las categorías iniciales, la fecha fija de demo y los movimientos sintéticos. |
| [`models/finance.model.ts`](src/app/core/models/finance.model.ts) | Tipos para gastos, categorías, ciclos, borradores y resúmenes financieros. |
| [`models/navigation.model.ts`](src/app/core/models/navigation.model.ts) | Identificadores, textos y fragmentos de las cuatro secciones de navegación. |
| [`services/finance-store.service.ts`](src/app/core/services/finance-store.service.ts) | Fuente del estado financiero. Restaura y guarda ajustes, gastos y categorías. Calcula el saldo disponible, el ritmo, el gasto reciente y los totales por categoría. |
| [`services/finance-persistence.service.ts`](src/app/core/services/finance-persistence.service.ts) | Lee, escribe y elimina datos JSON en `localStorage` mediante claves para el ámbito personal y el de demostración. |
| [`services/notification.service.ts`](src/app/core/services/notification.service.ts) | Gestiona el mensaje activo, su cierre y la pausa o reanudación del temporizador. |
| [`services/finance-store.service.spec.ts`](src/app/core/services/finance-store.service.spec.ts) | Prueba el alcance temporal de los cálculos, las operaciones con categorías y la restauración, separación y reinicio de estados guardados. |
| [`utils/cycle-validation.ts`](src/app/core/utils/cycle-validation.ts) | Convierte un borrador válido a `CycleSettings` o devuelve un error asociado al campo. |
| [`utils/finance.utils.ts`](src/app/core/utils/finance.utils.ts) | Interpreta importes, crea identificadores de categoría, cuenta días inclusivos, calcula la base utilizable y filtra gastos del ciclo. |
| [`utils/finance.utils.spec.ts`](src/app/core/utils/finance.utils.spec.ts) | Prueba el formato de importes, las fechas que cruzan el cambio de hora y la validación del borrador. |

## `src/app/features/`

Cada carpeta corresponde a una funcionalidad. El componente de pantalla coordina los datos y las acciones. Su carpeta `components/`, cuando existe, contiene las piezas propias de esa pantalla. En las tablas, las columnas `.ts`, `.html` y `.scss` enlazan respectivamente la lógica, la plantilla y los estilos de cada componente.

### `dashboard/`

Vista de Inicio. Resume cuánto queda disponible y cómo va el ciclo.

| Componente | Lógica `.ts` | Plantilla `.html` | Estilos `.scss` |
| --- | --- | --- | --- |
| `dashboard` | [Lee el estado y emite acciones de gasto y navegación](src/app/features/dashboard/dashboard.component.ts) | [Compone el encabezado y los cuatro bloques de Inicio](src/app/features/dashboard/dashboard.component.html) | [Distribución adaptable de los bloques](src/app/features/dashboard/dashboard.component.scss) |
| `available-summary` | [Recibe el resumen del ciclo y emite la acción de añadir gasto](src/app/features/dashboard/components/available-summary/available-summary.component.ts) | [Muestra el disponible, las reservas y la base utilizable](src/app/features/dashboard/components/available-summary/available-summary.component.html) | [Jerarquía del saldo y diseño de la tarjeta](src/app/features/dashboard/components/available-summary/available-summary.component.scss) |
| `spending-pace` | [Recibe los indicadores de ritmo calculados por el store](src/app/features/dashboard/components/spending-pace/spending-pace.component.ts) | [Compara el avance del ciclo con el gasto](src/app/features/dashboard/components/spending-pace/spending-pace.component.html) | [Barras, indicadores y métricas del ritmo](src/app/features/dashboard/components/spending-pace/spending-pace.component.scss) |
| `top-categories` | [Recibe los totales y emite acciones de la sección](src/app/features/dashboard/components/top-categories/top-categories.component.ts) | [Muestra las categorías principales y el estado vacío](src/app/features/dashboard/components/top-categories/top-categories.component.html) | [Filas y barras de categorías](src/app/features/dashboard/components/top-categories/top-categories.component.scss) |
| `recent-expenses` | [Recibe los gastos recientes y emite acciones de la sección](src/app/features/dashboard/components/recent-expenses/recent-expenses.component.ts) | [Lista gastos con fecha, categoría e importe](src/app/features/dashboard/components/recent-expenses/recent-expenses.component.html) | [Filas y distribución del listado](src/app/features/dashboard/components/recent-expenses/recent-expenses.component.scss) |

### `movements/`

Consulta, filtra y administra los gastos del ciclo.

| Componente | Lógica `.ts` | Plantilla `.html` | Estilos `.scss` |
| --- | --- | --- | --- |
| `movements` | [Gestiona búsqueda, filtros, orden, agrupación, borrado y posición de los menús](src/app/features/movements/movements.component.ts) | [Muestra métricas, controles, lista y selector desplegable](src/app/features/movements/movements.component.html) | [Distribución del resumen y de la pantalla](src/app/features/movements/movements.component.scss) |
| `movement-toolbar` | [Recibe el control de búsqueda y emite eventos de los selectores](src/app/features/movements/components/movement-toolbar/movement-toolbar.component.ts) | [Renderiza el buscador y los botones de categoría y orden](src/app/features/movements/components/movement-toolbar/movement-toolbar.component.html) | [Diseño adaptable de los controles](src/app/features/movements/components/movement-toolbar/movement-toolbar.component.scss) |
| `movement-ledger` | [Recibe los grupos por día y emite acciones de fila](src/app/features/movements/components/movement-ledger/movement-ledger.component.ts) | [Muestra gastos por fecha, confirmación de borrado y estados vacíos](src/app/features/movements/components/movement-ledger/movement-ledger.component.html) | [Filas, grupos, importes y acciones](src/app/features/movements/components/movement-ledger/movement-ledger.component.scss) |
| `expense-dialog` | [Prepara el formulario, busca categorías y valida importe, categoría y fecha](src/app/features/movements/components/expense-dialog/expense-dialog.component.ts) | [Renderiza el formulario de alta o edición de un gasto](src/app/features/movements/components/expense-dialog/expense-dialog.component.html) | [Distribución de campos y selector de categorías](src/app/features/movements/components/expense-dialog/expense-dialog.component.scss) |

### `categories/`

Gestiona el catálogo de categorías y muestra cómo se reparte el gasto del ciclo.

| Componente | Lógica `.ts` | Plantilla `.html` | Estilos `.scss` |
| --- | --- | --- | --- |
| `categories` | [Coordina el alta, la edición y la eliminación mediante el store](src/app/features/categories/categories.component.ts) | [Compone el resumen, el directorio, el análisis y el formulario modal](src/app/features/categories/categories.component.html) | [Distribución de la pantalla de categorías](src/app/features/categories/categories.component.scss) |
| `category-directory` | [Recibe categorías y emite las acciones de cada fila](src/app/features/categories/components/category-directory/category-directory.component.ts) | [Lista las categorías y muestra la confirmación de borrado](src/app/features/categories/components/category-directory/category-directory.component.html) | [Filas, métricas y controles por categoría](src/app/features/categories/components/category-directory/category-directory.component.scss) |
| `category-insights` | [Recibe la categoría principal y los totales](src/app/features/categories/components/category-insights/category-insights.component.ts) | [Muestra una lectura breve y las categorías con mayor gasto](src/app/features/categories/components/category-insights/category-insights.component.html) | [Distribución del análisis y sus indicadores](src/app/features/categories/components/category-insights/category-insights.component.scss) |
| `category-dialog` | [Mantiene el nombre y el icono del borrador y emite los datos del formulario](src/app/features/categories/components/category-dialog/category-dialog.component.ts) | [Muestra el campo de nombre, los iconos y el error](src/app/features/categories/components/category-dialog/category-dialog.component.html) | [Diseño del formulario y rejilla de iconos](src/app/features/categories/components/category-dialog/category-dialog.component.scss) |

### `settings/`

Edita el ciclo guardado, previsualiza los cambios y permite restablecer los datos del ámbito activo.

| Componente | Lógica `.ts` | Plantilla `.html` | Estilos `.scss` |
| --- | --- | --- | --- |
| `settings` | [Valida y guarda el borrador y confirma el restablecimiento de datos](src/app/features/settings/settings.component.ts) | [Compone el formulario, la vista previa y el diálogo de restablecimiento](src/app/features/settings/settings.component.html) | [Distribución de ajustes y previsualización](src/app/features/settings/settings.component.scss) |
| `settings-form` | [Recibe los controles, el error y el estado del borrador y emite acciones de guardar o deshacer](src/app/features/settings/components/settings-form/settings-form.component.ts) | [Muestra los campos de nómina, reservas y fechas y sus acciones](src/app/features/settings/components/settings-form/settings-form.component.html) | [Agrupación, separación y disposición de campos](src/app/features/settings/components/settings-form/settings-form.component.scss) |

### `setup/`

Pantalla de configuración del primer ciclo personal.

| Componente | Lógica `.ts` | Plantilla `.html` | Estilos `.scss` |
| --- | --- | --- | --- |
| `setup` | [Proporciona un borrador local, lo valida y aplica el ciclo inicial](src/app/features/setup/setup.component.ts) | [Guía la entrada de nómina, reservas y fechas](src/app/features/setup/setup.component.html) | [Distribución de los pasos y campos del formulario](src/app/features/setup/setup.component.scss) |

### `cycle/`

Lógica de formulario que usan tanto `setup/` como `settings/`. Cada pantalla proporciona su propia instancia del servicio para mantener un borrador independiente.

| Archivo | Función |
| --- | --- |
| [`cycle-form-state.service.ts`](src/app/features/cycle/cycle-form-state.service.ts) | Define el formulario reactivo, carga valores iniciales, valida y calcula la vista previa de reservas, gasto, base y disponible. |
| [`cycle-form-state.service.spec.ts`](src/app/features/cycle/cycle-form-state.service.spec.ts) | Comprueba los cálculos de previsualización, el aislamiento de borradores y el tratamiento de importes incompletos. |

## `src/app/layouts/`

Las carpetas `app-shell/`, `app-header/` y `app-navigation/` contienen los componentes que forman el marco común de las pantallas.

| Componente | Lógica `.ts` | Plantilla `.html` | Estilos `.scss` |
| --- | --- | --- | --- |
| `app-shell` | [Inicializa el store, controla la sección activa y guarda los gastos que emite el diálogo](src/app/layouts/app-shell/app-shell.component.ts) | [Monta la cabecera, la vista activa, las notificaciones, la navegación móvil y el diálogo](src/app/layouts/app-shell/app-shell.component.html) | [Marco general, contenido y enlace de salto](src/app/layouts/app-shell/app-shell.component.scss) |
| `app-header` | [Recibe la sección activa y el estado de demo y configuración](src/app/layouts/app-header/app-header.component.ts) | [Muestra la marca y la navegación de escritorio cuando corresponde](src/app/layouts/app-header/app-header.component.html) | [Aspecto y distribución adaptable de la cabecera](src/app/layouts/app-header/app-header.component.scss) |
| `app-navigation` | [Lee las secciones y emite la selección del usuario](src/app/layouts/app-navigation/app-navigation.component.ts) | [Renderiza los controles de navegación y marca la sección activa](src/app/layouts/app-navigation/app-navigation.component.html) | [Variantes de escritorio y móvil](src/app/layouts/app-navigation/app-navigation.component.scss) |

## `src/app/shared/`

Piezas que se usan en varias pantallas. Los componentes de interfaz están en `components/`, la directiva de actualización en `directives/`, los formatos de plantilla en `pipes/` y sus funciones auxiliares en `utils/`.

### `components/`

Cada pieza reutilizable dispone de lógica, plantilla y estilos propios.

| Componente | Lógica `.ts` | Plantilla `.html` | Estilos `.scss` |
| --- | --- | --- | --- |
| `category-icon` | [Asocia la clave de categoría a un icono de Lucide](src/app/shared/components/category-icon/category-icon.component.ts) | [Renderiza el icono asociado](src/app/shared/components/category-icon/category-icon.component.html) | [Alineación y dimensiones del icono](src/app/shared/components/category-icon/category-icon.component.scss) |
| `dialog` | [Gestiona el cierre, el foco dentro del modal y su devolución al disparador](src/app/shared/components/dialog/dialog.component.ts) | [Proporciona la estructura modal y proyecta el contenido de cada formulario](src/app/shared/components/dialog/dialog.component.html) | [Fondo, panel y variantes de tamaño](src/app/shared/components/dialog/dialog.component.scss) |
| `form-field` | [Recibe un control reactivo y sus atributos de estado y accesibilidad](src/app/shared/components/form-field/form-field.component.ts) | [Une etiqueta, entrada y sufijo](src/app/shared/components/form-field/form-field.component.html) | [Presentación del campo y del estado inválido](src/app/shared/components/form-field/form-field.component.scss) |
| `notification` | [Conecta la interfaz con NotificationService](src/app/shared/components/notification/notification.component.ts) | [Muestra el mensaje y enlaza acciones de pausa y cierre](src/app/shared/components/notification/notification.component.html) | [Posición y presentación del aviso](src/app/shared/components/notification/notification.component.scss) |
| `row-actions` | [Gestiona apertura, cierre y eventos de edición y borrado](src/app/shared/components/row-actions/row-actions.component.ts) | [Muestra el botón de acciones y sus opciones](src/app/shared/components/row-actions/row-actions.component.html) | [Posición y aspecto del menú de fila](src/app/shared/components/row-actions/row-actions.component.scss) |
| `select-menu` | [Maneja la selección y la navegación con teclado](src/app/shared/components/select-menu/select-menu.component.ts) | [Renderiza la lista de opciones con su estado seleccionado](src/app/shared/components/select-menu/select-menu.component.html) | [Presentación y posición del selector](src/app/shared/components/select-menu/select-menu.component.scss) |

### `directives/`, `pipes/` y `utils/`

| Archivo | Función |
| --- | --- |
| [`directives/refresh-on-change.directive.ts`](src/app/shared/directives/refresh-on-change.directive.ts) | Activa una transición breve cuando cambia el valor observado por la directiva. |
| [`pipes/cycle-date.pipe.ts`](src/app/shared/pipes/cycle-date.pipe.ts) | Formatea fechas del ciclo en versión corta o larga. |
| [`pipes/draft-money.pipe.ts`](src/app/shared/pipes/draft-money.pipe.ts) | Formatea importes del borrador y admite la representación de deducciones. |
| [`pipes/money.pipe.ts`](src/app/shared/pipes/money.pipe.ts) | Formatea importes en euros desde las plantillas. |
| [`pipes/percent.pipe.ts`](src/app/shared/pipes/percent.pipe.ts) | Formatea porcentajes desde las plantillas. |
| [`utils/format.utils.ts`](src/app/shared/utils/format.utils.ts) | Centraliza formatos de moneda, porcentaje, fecha e importes del borrador. |
| [`utils/ui-scheduler.ts`](src/app/shared/utils/ui-scheduler.ts) | Programa tareas diferidas de interfaz y cancela las pendientes al destruir el contexto de Angular. |
