# Arquitectura del frontend

`App` monta `AppShellComponent`. El layout coordina la navegación por los fragmentos existentes y el diálogo de gastos disponible desde todas las vistas.

```text
src/app/
├── core/
│   ├── data/          # Configuración inicial y datos sintéticos
│   ├── models/        # Contratos de dominio, sin componentes ni iconos de librería
│   ├── services/      # Estado financiero compartido y notificaciones
│   └── utils/         # Conversión de importes, fechas y validación del ciclo
├── features/
│   ├── dashboard/    # Disponible, ritmo, categorías principales y gastos recientes
│   ├── movements/    # Resumen, filtros, libro de movimientos y formulario de gasto
│   ├── categories/   # Resumen, directorio, lectura y formulario de categoría
│   ├── settings/     # Ajustes, formulario y previsualización del ciclo
│   ├── setup/        # Configuración inicial
│   └── cycle/        # Borrador y validación compartidos por setup y settings
├── layouts/          # Shell, cabecera y navegación común a escritorio/móvil
└── shared/
    ├── components/  # Campo de formulario, diálogo, listbox, icono y notificación
    ├── directives/  # Animación al actualizar el resumen
    ├── pipes/        # Moneda, porcentaje, fechas e importes del borrador
    └── utils/        # Formato y callbacks ligados al ciclo de vida
```

## Estado y comunicación

- `FinanceStore` es la única fuente del estado financiero. Publica signals de solo lectura, actualiza arrays de forma inmutable y deriva los resúmenes con `computed`.
- Los componentes de cada funcionalidad coordinan sus acciones. Los componentes de presentación reciben datos con `input()` y emiten intenciones con `output()`; no acceden al componente raíz ni heredan su implementación.
- Los formularios usan controles reactivos tipados. `CycleFormState` se proporciona en cada pantalla de configuración para que sus borradores sean independientes. El padre entrega los controles a los campos y al formulario hijo.
- RxJS conecta cambios de formulario y eventos de navegación; `toSignal` y `takeUntilDestroyed` vinculan estos flujos a Angular. Los temporizadores se cancelan al destruir su propietario.
- Los componentes son standalone y usan `OnPush`. TypeScript y las plantillas se comprueban en modo estricto, sin `any` ni `$any`.

## Estilos y comportamiento

Los estilos de cada sección viven junto al componente con encapsulación de Angular. `src/styles/` conserva los tokens, los elementos comunes y las reglas que atraviesan intencionadamente los componentes de icono/formulario. La navegación mantiene `?demo=1` y los fragmentos `#inicio`, `#movimientos`, `#categorias` y `#ajustes`.

Los datos siguen en memoria. Los formularios emiten un borrador validado; las pantallas lo aplican al estado compartido. No se simula una petición HTTP para guardar un cambio local.

## Verificación

```sh
npm run build
npm test -- --watch=false
```

Las pruebas de integración operan sobre los controles visibles. Las pruebas de servicios verifican los límites de ciclo, la reasignación de categorías, los resúmenes reactivos y el aislamiento de los borradores.

Referencias: [guía de estilo de Angular](https://angular.dev/style-guide), [entradas de componentes](https://angular.dev/guide/components/inputs) y [formularios reactivos](https://angular.dev/guide/forms/reactive-forms).
