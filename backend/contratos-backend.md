# Contratos del backend de Latte Factor

Contrato de API REST v1 para conectar Angular con Go y PostgreSQL, basado en `front-dev` (`c0c0f83`). Actualmente `FinanceStore` guarda el estado personal y de demo en `localStorage` mediante `FinancePersistenceService`. Con la integración, PostgreSQL será la fuente persistente para ambos modos. Angular mantendrá en memoria los datos de la API y los borradores de formularios.

## Rutas y ámbito de los datos

Las rutas de la tabla son relativas a `/api/v1` para el modo personal y a `/api/v1/demo` para la demo. Ambos modos usan los mismos esquemas y operaciones. Las peticiones con cuerpo reciben `Content-Type: application/json`. Las respuestas con cuerpo son JSON. Los `PUT` reemplazan todos los campos editables del recurso.

El middleware entrega al caso de uso un identificador de propietario validado en el servidor. La ruta determina el modo. Usar ambos valores para acotar todas las consultas, escrituras y restablecimientos. Cada propietario tiene su propio estado personal y su propia copia de la demo. El mecanismo de autenticación y la forma de entregar la identidad al backend quedan por acordar. Para desarrollar y probar los casos de uso se puede inyectar una identidad de prueba.

| Método y ruta | Caso de uso Go | Entrada | Éxito | Pantalla |
| --- | --- | --- | --- | --- |
| `GET /finance` | `GetFinanceState` | Sin cuerpo | `200 FinanceState` | Inicio de la app y reintento de carga |
| `PUT /cycle` | `UpdateCycleSettings` | `CycleSettings` | `200 UpdateCycleResult` | Configuración inicial y Ajustes |
| `POST /expenses` | `CreateExpense` | `ExpenseDraft` | `201 Expense` | Añadir gasto |
| `PUT /expenses/{id}` | `UpdateExpense` | `ExpenseDraft` | `200 Expense` | Editar gasto |
| `DELETE /expenses/{id}` | `DeleteExpense` | Sin cuerpo | `204` sin cuerpo | Eliminar gasto |
| `POST /categories` | `CreateCategory` | `CategoryDraft` | `201 CategoryDefinition` | Añadir categoría |
| `PUT /categories/{key}` | `UpdateCategory` | `CategoryDraft` | `200 CategoryDefinition` | Editar categoría |
| `DELETE /categories/{key}` | `DeleteCategory` | Sin cuerpo | `200 DeleteCategoryResult` | Eliminar categoría y comunicar cuántos gastos se han reasignado |
| `POST /finance/reset` | `ResetFinanceState` | Sin cuerpo | `200 FinanceState` | Borrar los datos del modo activo desde Ajustes tras la confirmación |

## Esquemas JSON

Los nombres y tipos públicos siguen los modelos de Angular. Los campos son obligatorios salvo `ExpenseDraft.description`. Una cadena vacía y un importe de cero son valores distintos de un campo ausente. Rechazar `null` en los campos del formulario. Las colecciones vacías se devuelven como `[]`.

```ts
type CategoryIconKey =
  | 'coffee' | 'food' | 'transport' | 'subscriptions'
  | 'home' | 'health' | 'shopping' | 'other';

type CategoryDraft = { name: string; iconKey: CategoryIconKey };
type CategoryDefinition = CategoryDraft & { key: string };

type ExpenseDraft = {
  amount: number;
  category: string;
  date: string;
  description?: string;
};
type Expense = Omit<ExpenseDraft, 'description'> & {
  id: number;
  description: string;
};

type CycleSettings = {
  salary: number;
  fixed: number;
  savings: number;
  commitments: number;
  start: string;
  end: string;
};

type FinanceState = {
  cycle: CycleSettings;
  expenses: Expense[];
  categories: CategoryDefinition[];
  accumulatedSavings: number;
  setupRequired: boolean;
};
type UpdateCycleResult = { cycle: CycleSettings; setupRequired: false };
type DeleteCategoryResult = { movedExpenses: number };
```

- **Importes.** Números JSON en euros, por ejemplo `12.50`. Cada importe debe ser un múltiplo exacto de un céntimo y como máximo `9999999999.99` euros. Devolver `422` cuando el valor quede fuera de los límites o requiera redondeo. Validar el decimal antes de convertirlo a céntimos para evitar errores de coma flotante. Angular acepta actualmente más decimales y deberá mostrar la validación del servidor o anticiparla en el formulario.
- **Fechas.** Días naturales válidos en formato `YYYY-MM-DD`, con años de 0001 a 9999 y sin hora. Los límites del ciclo son inclusivos y permiten un ciclo de un solo día. Para inicializar el mes personal, usar la zona horaria configurada en el despliegue. Angular seguirá usando la fecha local del navegador para calcular el ritmo.
- **Identificadores.** El servidor genera los `id` de gasto como enteros positivos únicos dentro de cada ámbito y representables con precisión por JavaScript (hasta `9007199254740991`). Un restablecimiento tampoco recicla identificadores emitidos. En edición se conserva el identificador de la ruta. Los nombres de categoría se pueden editar y su `key` permanece estable.

## Comportamiento por operación

### Carga, configuración y borrado

- **GetFinanceState.** Devuelve una vista coherente de ciclo, categorías y **todos los gastos guardados**, incluso si quedan fuera del ciclo activo. Ajustes usa esos gastos para previsualizar lo gastado y el disponible al cambiar las fechas antes de guardar. Ordenar gastos por fecha descendente y, en empate, por `id` descendente. Devolver las categorías en orden de alta, comenzando por el orden inicial indicado debajo.
- **Primera carga personal.** `setupRequired: true`, `accumulatedSavings: 0`, `expenses: []` y categorías iniciales. Rellenar el formulario con `salary: 2100`, `fixed: 620`, `savings: 250` y `commitments: 90`, con `start` y `end` en el primer y último día del mes de la carga. Guardar este estado una sola vez por ámbito. La primera llamada puede ser también una escritura, que parte de esos mismos valores.
- **Primera carga de la demo.** Usar los datos sintéticos de `demo.data.ts`, con el ciclo del 1 al 31 de agosto de 2026, 13 gastos, las categorías iniciales, `setupRequired: false` y `accumulatedSavings: 1860`. Generar los identificadores al cargar los gastos de ejemplo. Los cambios de la demo se guardan en PostgreSQL en su propio ámbito. Angular usa el 17 de agosto de 2026 como fecha de referencia del ritmo en ese modo.
- **UpdateCycleSettings.** Exige `salary > 0` y `fixed`, `savings` y `commitments` mayores o iguales a cero. Exige `start <= end`. Permite una suma de reservas superior a la nómina. Guarda la configuración, pasa `setupRequired` a `false` y conserva todos los gastos aunque cambie el rango visible. `accumulatedSavings` empieza en cero para el ámbito personal y se conserva al guardar. El frontend actual carece de una operación para modificarlo o acumular automáticamente el ahorro reservado.
- **ResetFinanceState.** Restaura el estado de primera carga del modo solicitado en una sola transacción. En modo personal, deja el listado de gastos vacío y usa el mes del restablecimiento para las fechas iniciales. En demo, restaura los gastos de ejemplo con nuevos identificadores. Angular debe pedir confirmación y explicar qué datos se borrarán en el servidor.

Las categorías iniciales tienen el mismo `iconKey` que `key`.

| `key` | `name` |
| --- | --- |
| `coffee` | Café |
| `food` | Comida |
| `transport` | Transporte |
| `subscriptions` | Suscripciones |
| `home` | Casa |
| `health` | Salud |
| `shopping` | Compras |
| `other` | Otros |

### Gastos

- **CreateExpense / UpdateExpense.** Exigen un ciclo configurado, `amount > 0`, una `category` existente en el mismo ámbito y `date` dentro del ciclo configurado en el momento de guardar. Al editar, se valida la fecha nueva aunque la anterior haya quedado fuera del ciclo. Se admiten fechas futuras dentro del rango. Recortar espacios de `description` y validar un máximo de 80 unidades UTF‑16, como cuenta `maxlength` en HTML. Si se omite o queda vacía, guardar el nombre vigente de la categoría. La respuesta devuelve la descripción efectiva.
- **DeleteExpense.** Elimina por `id` dentro del ámbito solicitado. Un identificador inexistente devuelve `404`. Se puede eliminar un gasto conservado fuera del ciclo activo.

```http
POST /api/v1/expenses
Content-Type: application/json

{"amount":4.20,"category":"coffee","date":"2026-08-17"}
```

```json
{"id":42,"amount":4.2,"category":"coffee","date":"2026-08-17","description":"Café"}
```

### Categorías

- **CreateCategory / UpdateCategory.** Recortan el nombre y exigen entre 2 y 32 unidades UTF‑16, con `iconKey` dentro del catálogo. Para detectar duplicados, comparar los nombres tras aplicar la misma conversión a minúsculas que `toLocaleLowerCase('es')` en Angular. Esto distingue tildes y excluye la propia categoría al editar. Los cambios de nombre e icono se reflejan al mostrar los gastos asociados. Las descripciones guardadas se conservan.
- **CreateCategory.** Genera la clave como `slugify` en el frontend. Normaliza a NFD, quita los caracteres de `U+0300` a `U+036F`, convierte a minúsculas, reemplaza cada tramo fuera de `a-z0-9` por un guion y recorta los guiones extremos. Usa `categoria` si queda vacía y añade `-2`, `-3`, etc. si hay colisión. Trata `all` como una clave ocupada porque identifica el filtro «Todas» de Angular. Por ejemplo, `Más café` y `Mas cafe` generan `mas-cafe` y `mas-cafe-2` cuando se crean en ese orden.
- **UpdateCategory.** Permite editar el nombre y el icono de `other` y conserva la clave `other` para las reasignaciones futuras.
- **DeleteCategory.** Reasigna a `other` los gastos vinculados de **cualquier fecha** y elimina la categoría en la misma transacción. Devuelve el número de gastos reasignados, incluido cero, en `movedExpenses`. Rechaza el borrado de `other` y devuelve `404` para claves inexistentes.

## Errores HTTP

El cliente puede usar `error.code` para decidir cómo reaccionar, `error.field` para señalar un campo y `error.message` para mostrar el mensaje. Omitir `field` cuando el error corresponde a toda la operación. Para las fechas del ciclo, usar `dates` como el formulario de Ajustes.

```json
{
  "error": {
    "code": "expense_outside_cycle",
    "field": "date",
    "message": "Elige una fecha dentro del ciclo actual."
  }
}
```

| HTTP | `error.code` | Cuándo se devuelve |
| --- | --- | --- |
| `400` | `invalid_request` | JSON mal formado, cuerpo que no sea un objeto JSON o identificador de ruta con formato inválido |
| `401` | `authentication_required` | La petición carece de una identidad aceptada |
| `404` | `expense_not_found` / `category_not_found` | Recurso de la ruta inexistente en el ámbito solicitado |
| `409` | `setup_required` | Intento de guardar un gasto antes de configurar el ciclo |
| `409` | `duplicate_category_name` | Nombre de categoría duplicado. Campo `name` |
| `409` | `protected_category` | Intento de borrar `other` |
| `422` | `validation_failed` | Campo obligatorio ausente o valor, tipo, longitud o precisión inválidos, incluida una categoría de gasto inexistente (campo `category`) |
| `422` | `expense_outside_cycle` | Fecha válida fuera del ciclo. Campo `date` |
| `500` | `internal_error` | Error inesperado del servidor. El mensaje público omite detalles internos |

## Integración con Angular

- **Persistencia en el servidor.** Reemplazar `FinancePersistenceService.read/write/clear` por un cliente HTTP que use la API tanto para cargar como para guardar. Ante un fallo de conexión, mantener los borradores en memoria y mostrar una opción de reintento.
- **Carga y escrituras.** Cargar `FinanceState` desde la API al abrir, recargar, cambiar de modo o reintentar. Mostrar un estado de carga hasta conocer `setupRequired` y aplicar solo las respuestas correspondientes al modo activo. Tras una escritura exitosa, actualizar `FinanceStore` con la respuesta, cerrar el formulario y notificar el resultado. Para `DELETE /expenses/{id}`, retirar el gasto al recibir `204`. Tras eliminar una categoría, usar `movedExpenses` en la notificación y refrescar ambos listados con `GET /finance`. Si falla ese refresco, reintentar la lectura, dado que el borrado ya está confirmado. Si se pierde la respuesta de un alta `POST`, recargar el estado antes de que el usuario decida si vuelve a enviarla.
- **Inicio y Categorías.** Angular filtra los gastos por el rango activo y calcula `usableBase = max(0, salary - fixed - savings - commitments)`, `spent = suma de gastos del ciclo` y `available = usableBase - spent`, que puede ser negativo. También calcula el ritmo con los días inclusivos, toma los cuatro gastos recientes y deriva los totales y porcentajes por categoría a partir de los mismos datos.
- **Movimientos.** Angular combina búsqueda parcial por descripción o nombre de categoría con filtro por categoría. La búsqueda ignora mayúsculas y minúsculas y distingue tildes. El orden secundario por `id` sigue el sentido del orden por fecha. Angular agrupa por día y calcula cantidad de resultados, total y media sobre la selección.
- **Selección de modo.** `?demo=1` hace que Angular use el prefijo `/api/v1/demo` para todas sus peticiones financieras. El texto de Ajustes debe indicar que los datos se guardan en el servidor.
- **Datos existentes en el navegador.** La v1 inicial arranca desde PostgreSQL y deja intactas las claves antiguas `latte-factor:personal:v1` y `latte-factor:demo:v1`. Si ya hay datos personales que deban conservarse, acordar su importación antes del cambio de versión. El traspaso debe leer una vez la copia personal, validarla, guardar ciclo, categorías y gastos juntos, incluidos los que quedan fuera del ciclo, y comprobar en la API el estado importado antes de retirar la copia local. Una importación debe proteger los datos que la cuenta ya tenga en el servidor.
- **Alcance de esta versión.** Los contratos cubren las pantallas implementadas en `front-dev`. Los ingresos recurrentes, el saldo editable, el histórico de ciclos como entidad y CSV requieren sus propios contratos cuando lleguen al frontend.

## Guía de implementación en Go

- **`internal/domain/model` y `internal/domain/error`.** Entidades de gasto, categoría y configuración del ciclo, con validación y errores tipados.
- **`internal/domain/service`.** Casos de uso de la tabla. Reciben por constructor los puertos necesarios. La validación dependiente del estado, como comprobar categoría y ciclo al guardar un gasto, forma parte del caso de uso.
- **`internal/domain/repository` e `internal/infrastructure/persistence`.** Puertos para leer el estado y escribir ciclo, gastos y categorías. En PostgreSQL, crear un registro de estado por ámbito con restricción única sobre `(owner_id, mode)`. Guardar configuración, `setupRequired` y ahorro acumulado asociados al ámbito. Guardar importes como céntimos en `BIGINT` y fechas en `DATE`. Usar unicidad sobre `(scope_id, key)` y `(scope_id, normalized_name)` para categorías, guardar su orden de alta y usar una clave ajena compuesta `(scope_id, category_key)` desde gastos. El nombre normalizado es el nombre recortado y convertido a minúsculas con la misma semántica que Angular.
- **Transacciones.** Serializar las escrituras del mismo ámbito, por ejemplo bloqueando su fila de estado antes de leer y aplicar reglas. Así, un gasto se valida con el ciclo vigente y una categoría no puede desaparecer durante el alta. Inicialización, borrado con reasignación y restablecimiento deben confirmarse de forma atómica. `GET /finance` debe leer una instantánea coherente del ámbito.
- **`internal/application/dto` e `internal/interfaces/http`.** Mapear entre dominio y JSON. Los handlers leen la petición, llaman al caso de uso y traducen su resultado al estado HTTP.

## Comprobaciones de aceptación

1. La primera carga abre la configuración con categorías iniciales y sin gastos. Guardar y volver a cargar conserva el ciclo y abre Inicio.
2. Se guarda un gasto en cada límite del ciclo. Un día fuera del rango devuelve `422`. Cambiar las fechas conserva los gastos y Ajustes los recupera para la previsualización. Un ciclo de un día admite gastos en ese día.
3. Editar un gasto conserva su `id`. Dos gastos con la misma fecha se ordenan como espera Movimientos. Eliminar un gasto actualiza el total al aplicar el cambio.
4. Crear «Más café» y «Mas cafe» produce claves distintas. Crear « más CAFÉ » después devuelve `409`. Renombrar una categoría cambia su nombre visible en los movimientos sin modificar su clave.
5. Eliminar una categoría con gastos dentro y fuera del ciclo devuelve el total reasignado. Todos aparecen vinculados a `other`. Intentar borrar `other` devuelve `409`.
6. El borrado personal deja el estado inicial tras recargar. Los cambios de la demo se conservan al recargar y su restablecimiento solo afecta al ámbito de demo.
7. Con el almacenamiento local del navegador bloqueado, se pueden guardar cambios desde ambos modos y recuperarlos al recargar. Si guardar falla, Angular conserva el borrador y muestra el error.
8. Dos propietarios ven estados independientes. Un gasto de otro ámbito devuelve `404` si se intenta editar o borrar. Dos altas simultáneas con el mismo nombre de categoría producen una única categoría y una respuesta `409`.

## Referencias en el frontend

Las rutas de esta sección corresponden al árbol de la rama `front-dev`.

- Tipos y estado actual. [finance.model.ts](../frontend/latte-factor/src/app/core/models/finance.model.ts) · [finance-store.service.ts](../frontend/latte-factor/src/app/core/services/finance-store.service.ts) · [finance-persistence.service.ts](../frontend/latte-factor/src/app/core/services/finance-persistence.service.ts)
- Validaciones y previsualización. [cycle-validation.ts](../frontend/latte-factor/src/app/core/utils/cycle-validation.ts) · [cycle-form-state.service.ts](../frontend/latte-factor/src/app/features/cycle/cycle-form-state.service.ts) · [expense-dialog.component.ts](../frontend/latte-factor/src/app/features/movements/components/expense-dialog/expense-dialog.component.ts)
- Filtros, valores iniciales y pruebas de comportamiento. [movements.component.ts](../frontend/latte-factor/src/app/features/movements/movements.component.ts) · [demo.data.ts](../frontend/latte-factor/src/app/core/data/demo.data.ts) · [finance-store.service.spec.ts](../frontend/latte-factor/src/app/core/services/finance-store.service.spec.ts)
