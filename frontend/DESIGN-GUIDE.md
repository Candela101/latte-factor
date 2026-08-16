# Latte Factor Design Guide

## Vision

Latte Factor es una aplicacion para controlar los gastos personales de forma sencilla. La interfaz debe ayudar a entender el dinero sin tension: calma, claridad, minimalismo y pequenas senales visuales que conviertan el seguimiento de gastos en un ritual cotidiano.

La direccion principal es **Personal Calm**: calida, simple, humana y orientada a habitos personales. No debe sentirse como una fintech corporativa, una app infantil, un dashboard saturado ni una banca fria.

## Design Principles

1. **Claridad antes que detalle**
   Mostrar primero lo que ayuda a decidir: gasto desde la ultima nomina, evolucion diaria y categorias principales. El detalle debe estar disponible sin dominar la pantalla.

2. **Calma visual**
   Usar aire, jerarquia limpia, superficies suaves y pocos elementos compitiendo por atencion. Evitar colores chillones, gradientes protagonistas y componentes decorativos sin funcion.

3. **Cafe como guino, no como disfraz**
   El nombre puede inspirar calidez, ritual, tonos tostados y microcopy cercano, pero la app sigue siendo una herramienta de finanzas personales.

4. **Datos comprensibles**
   Graficas, tablas y filtros deben ser faciles de leer en segundos. Las visualizaciones tienen que explicar patrones, no impresionar.

5. **Cercania sin juicio**
   Cuando el usuario gasta mas de lo habitual, advertir suavemente. Cuando va bien, celebrar con moderacion. Nunca culpabilizar.

## Inspiration

Referencia visual: [Syra Coffee](https://syra.coffee/).

Elementos a tomar como inspiracion:

- Sensacion de ritual cotidiano y producto cercano.
- Composicion aireada con bloques claros y lectura directa.
- Tono humano, simple y poco tecnico.
- Uso de cafe como universo visual sin hacerlo caricaturesco.

No copiar literalmente su ecommerce, sus patrones de compra ni su direccion comercial. Latte Factor debe sentirse como una herramienta personal, no como una tienda.

## Brand Personality

- **Calma:** la app reduce ruido mental.
- **Claridad:** cada dato tiene un proposito evidente.
- **Minimalismo:** pocos elementos, bien jerarquizados.
- **Cercania:** textos en espanol, tono natural y amable.
- **Confianza:** finanzas claras, pero sin lenguaje bancario frio.

Voz recomendada:

- Usar frases cortas.
- Hablar de "tus gastos", "tu nomina", "este mes", "vas bien".
- Evitar jerga financiera innecesaria.
- Evitar mensajes moralistas como "has gastado demasiado".

Ejemplos:

- Bien: "Vas 12% por debajo de tu ritmo habitual."
- Bien: "El gasto en ocio subio esta semana."
- Evitar: "Alerta critica de desviacion presupuestaria."
- Evitar: "Has gestionado mal tu dinero."

## Color System

La paleta combina tres mundos: verde para finanzas positivas, azul para claridad analitica y marron para el guino al cafe. El marron debe ser acento calido, no el color dominante de toda la aplicacion.

### Light Theme

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-bg` | `#FAF8F4` | Fondo principal calido |
| `--color-surface` | `#FFFFFF` | Paneles, modales, tablas |
| `--color-surface-soft` | `#F1ECE5` | Bloques secundarios |
| `--color-text` | `#24211E` | Texto principal |
| `--color-text-muted` | `#6D655E` | Texto secundario |
| `--color-border` | `#DED6CC` | Bordes suaves |
| `--color-coffee` | `#7A4B2A` | Marca, iconos puntuales, detalles |
| `--color-coffee-dark` | `#4D2F1F` | Hover/activo sobre cafe |
| `--color-finance` | `#2F7D5A` | Positivo, ahorro, ingresos |
| `--color-clarity` | `#256D85` | Datos, enlaces, foco analitico |
| `--color-warning` | `#B7791F` | Avisos suaves |
| `--color-danger` | `#B84A4A` | Errores o riesgo alto |

### Dark Theme

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-bg` | `#151311` | Fondo principal |
| `--color-surface` | `#211D19` | Paneles, modales, tablas |
| `--color-surface-soft` | `#2B2520` | Bloques secundarios |
| `--color-text` | `#F4EFE8` | Texto principal |
| `--color-text-muted` | `#B8ADA2` | Texto secundario |
| `--color-border` | `#3D352E` | Bordes suaves |
| `--color-coffee` | `#C28A5C` | Marca, iconos puntuales, detalles |
| `--color-coffee-dark` | `#E0B083` | Hover/activo sobre cafe |
| `--color-finance` | `#74C69D` | Positivo, ahorro, ingresos |
| `--color-clarity` | `#7CC4D8` | Datos, enlaces, foco analitico |
| `--color-warning` | `#E0B15A` | Avisos suaves |
| `--color-danger` | `#E07A7A` | Errores o riesgo alto |

### Category Palette

Cada categoria debe tener icono y color propio. Las categorias predefinidas pueden tener personalidad, pero deben seguir siendo faciles de escanear.

| Categoria | Color | Icono sugerido |
| --- | --- | --- |
| Comida | `#C86F3D` | Utensils |
| Cafe y snacks | `#9A623A` | Coffee |
| Transporte | `#487B9B` | Train / Car |
| Casa | `#8F6A45` | Home |
| Suscripciones | `#7C6FB0` | Repeat |
| Ocio | `#D68A5B` | Sparkles |
| Salud | `#4F9A83` | HeartPulse |
| Compras | `#B86A7A` | ShoppingBag |
| Ingresos | `#2F7D5A` | Wallet |
| Otros | `#7A746D` | CircleEllipsis |

## Typography

La tipografia debe sentirse amable y redondeada.

Recomendacion:

- Principal: `Nunito Sans`.
- Alternativa si no se anade fuente externa: system font stack con `Inter`, `Segoe UI`, `Roboto`, `Arial`, `sans-serif`.
- Numeros: activar `font-variant-numeric: tabular-nums;` en importes, tablas y metricas para que no salten visualmente.

Escala sugerida:

| Uso | Tamano | Peso |
| --- | --- | --- |
| Titulo de pantalla | 28-36px | 700 |
| Seccion | 20-24px | 700 |
| Tarjeta/metrica | 16-18px | 700 |
| Cuerpo | 15-16px | 400-500 |
| Ayuda/metadata | 12-14px | 500 |

No usar titulares gigantes dentro de paneles compactos. La app debe sentirse visual, pero no editorial.

## Layout

- Diseno responsive para movil, tablet y desktop.
- Maximo ancho recomendado para vistas principales: `1200px`.
- Espaciado base: `4px`, con pasos de `8`, `12`, `16`, `24`, `32`, `48`.
- Radio de borde: `8px` en tarjetas, inputs y botones.
- Evitar tarjetas dentro de tarjetas.
- Usar bandas o layouts sin marco para secciones generales; reservar cards para elementos repetidos, metricas, graficas, tablas y modales.
- En desktop, priorizar una vista de dashboard aireada.
- En movil, priorizar una columna con acciones rapidas accesibles.

## App Structure

La primera pantalla debe sentirse minimalista y enfocada. Debe evitar una sidebar pesada, paneles analiticos acumulados o demasiadas graficas simultaneas. La portada debe resolver tres preguntas: cuanto he gastado desde la ultima nomina, si voy bien y que puedo registrar ahora.

La primera pantalla debe mostrar:

1. **Gasto desde la ultima nomina**
   Metrica principal, con comparacion suave frente al ritmo esperado o periodo anterior si existe. Debe ser el foco visual.

2. **Grafica de evolucion**
   Linea desde el dia de la ultima nomina hasta hoy. Debe acompanar a la metrica principal, no competir con ella.

3. **Resumen por categorias**
   Lista visual corta con colores e iconos. Reservar donuts, barras mensuales y analisis avanzado para vistas secundarias.

4. **Ultimos movimientos**
   Lista compacta con pocos elementos. La tabla filtrable completa debe vivir en una pantalla de detalle.

5. **Accion principal**
   Boton visible para anadir gasto.

Navegacion sugerida:

- Inicio
- Gastos
- Ingresos
- Categorias
- Analisis
- Importar/Exportar
- Ajustes

## Components

### Buttons

- Primario: acciones de creacion o confirmacion, color `--color-finance` o `--color-coffee` segun contexto.
- Secundario: superficie neutra con borde.
- Peligro: solo para borrar datos o acciones irreversibles.
- Usar icono + texto cuando la accion sea importante.
- Usar solo icono con tooltip para acciones repetidas o compactas.

### Forms

Decision de producto: usar **modal rapido** para anadir gastos e ingresos desde cualquier pantalla.

Motivo: reduce friccion y encaja con uso personal frecuente. Para edicion avanzada o importacion CSV, usar pantalla dedicada.

Campos para gasto:

- Importe
- Categoria
- Fecha
- Descripcion opcional
- Metodo o nota opcional si se decide mas adelante

El campo importe debe recibir foco por defecto. La categoria debe poder elegirse visualmente con icono y color.

### Tables

- Las tablas deben ser filtrables.
- Usar filas con buena altura tactil en movil.
- Mostrar icono/color de categoria.
- Alinear importes a la derecha.
- Usar numeros tabulares.
- Permitir ordenar por fecha, importe y categoria.

### Charts

Graficas principales:

- Linea de evolucion del gasto desde la ultima nomina.
- Donut por categoria.
- Barras mensuales.
- Tabla filtrable para detalle.

Reglas:

- No depender solo del color: incluir etiquetas, leyendas o iconos.
- Evitar mas de 6-8 segmentos visibles en donut; agrupar el resto como "Otros".
- Mantener ejes y leyendas discretos.
- Usar tooltips claros y breves.

### Empty States

Los estados vacios deben ser utiles y calmados.

Ejemplo:

- "Todavia no hay gastos desde tu ultima nomina."
- "Anade el primero para ver tu evolucion."

Evitar ilustraciones grandes si empujan la accion principal demasiado abajo.

## Interaction

- Animaciones suaves, cortas y funcionales: `150ms` a `220ms`.
- Hover discreto en desktop.
- Estados de foco visibles para teclado.
- Confirmacion para borrar, importar datos o reemplazar informacion local.
- Feedback inmediato al guardar: toast breve o confirmacion inline.

## Tone And Microcopy

Idioma: espanol.

Tono: cercano, claro y motivador sin exagerar.

Patrones:

- "Anadir gasto"
- "Gasto desde tu ultima nomina"
- "Evolucion diaria"
- "Vas bien"
- "Atencion suave"
- "Exportar datos"
- "Importar CSV"

Mensajes de alerta:

- Bien: "Este ritmo es un poco mas alto de lo habitual."
- Bien: "El gasto en cafe subio esta semana."
- Evitar: "Estas gastando mal."

Celebraciones:

- Bien: "Buen ritmo: vas por debajo de tu media."
- Bien: "Has mantenido el gasto estable estos dias."
- Evitar confeti, gamificacion pesada o celebraciones invasivas.

## Accessibility

Aunque no hay requisitos especificos por ahora, aplicar una base solida:

- Contraste minimo WCAG AA para texto.
- No comunicar estados solo con color.
- Objetivos tactiles de al menos `44px`.
- Navegacion por teclado en modales, tablas y menus.
- `aria-label` en botones solo icono.
- Respetar `prefers-reduced-motion`.

## Implementation Notes

Aplicar esta guia en `frontend/latte-factor`.

Recomendaciones tecnicas:

- Definir tokens globales en `src/styles.scss`.
- Separar tema claro y oscuro con atributos como `[data-theme='light']` y `[data-theme='dark']`, o con clases en el contenedor raiz.
- Mantener componentes standalone de Angular.
- Si se anade libreria de iconos, preferir `lucide-angular` por su estilo limpio y redondeado.
- Para graficas, elegir una libreria que permita responsive real, tooltips accesibles y control fino de colores.
- Los importes deben formatearse con locale espanol y moneda configurable.

## Design Checklist

Antes de dar por buena una pantalla:

- La accion principal esta clara en menos de 3 segundos.
- La pantalla respira y no parece un dashboard financiero saturado.
- El cafe aparece como guino, no como tema dominante.
- Los datos importantes se leen en movil.
- Los colores de categorias son distinguibles.
- Los avisos son suaves y no culpabilizan.
- El modo claro y oscuro mantienen contraste suficiente.
- La tabla y las graficas pueden entenderse sin depender solo del color.
