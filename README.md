# @doscientos/ui

Primitives React accesibles, rápidas y temables para los productos de Doscientos. No depende de Next.js, Astro, router, backend ni estado de datos.

Requiere React y React DOM 19 o superior.

El criterio visual y de producto está documentado en [DESIGN-GUIDELINES.md](./DESIGN-GUIDELINES.md). Ese documento es parte del contrato del paquete: explica cómo combinar las primitives para que una aplicación Doscientos se sienta premium, no solo qué componentes existen.

Para elegir componentes y patrones rápidamente, consulta la [guía para agentes](./AGENT-GUIDE.md).

Para contribuir al paquete, consulta la [arquitectura interna](docs/architecture.md) y ejecuta `pnpm ui:list` para localizar una familia pública.

## Documentación y agentes

El paquete incluye `dist/llms.txt`, `dist/llms-full.txt` y `dist/component-catalog.json`.
Se generan desde la API TypeScript y las stories; [guía de IA](docs/ai.md),
[integración](docs/integration.md) y [accesibilidad](docs/accessibility.md).
Ejecuta `pnpm ui:docs` para regenerarlos, `pnpm ui:check` para validar el catálogo.

## Alcance

- Foundations: tokens CSS, tema claro/oscuro y utilidades de clases y texto.
- Controles y formularios: botones, campos, selección, feedback, búsqueda y validación accesible.
- Navegación y overlays: tabs, menús, breadcrumbs, tooltip, popover, dialogs, drawers y bottom sheets.
- Datos y estados: tablas, cards, avatares, badges, skeletons, alertas y estados vacíos.
- Patrones de aplicación: shell, sidebar, cabeceras, toolbars, paginación, toasts y carga.
- Hooks: debounce, cambios no guardados y autosave sin acoplamiento a transporte o datos.

Los componentes de dominio, llamadas API, navegación, toasts y layouts permanecen en cada aplicación.

La base de accesibilidad interactiva es `react-aria-components`.
Los consumidores importan exclusivamente `@doscientos/ui`: React Aria queda
encapsulado para que las APIs, tokens y accesibilidad sean consistentes.
`DataTable` usa TanStack Table como motor de datos; conserva una tabla HTML nativa.

## Uso en una aplicación React con Tailwind v4

Instala el paquete y React como dependencia de tu aplicación. Después, importa una sola vez los estilos compilados en el punto de entrada CSS.

```css
@layer theme, base, components, utilities;
@import '@doscientos/ui/styles.css';
@import 'tailwindcss';
```

Declara primero el orden de capas y carga los estilos de la biblioteca antes que Tailwind. Así sus utilidades conservan la misma
prioridad que las de la aplicación y las clases de la aplicación pueden ajustar los componentes:
por ejemplo, `pl-8` reserva espacio para un icono aunque el campo incluya `px-3`.

```tsx
import { Button, Field, FieldLabel, Input } from '@doscientos/ui'

export function ProfileName() {
  return (
    <Field>
      <FieldLabel htmlFor="name">Nombre</FieldLabel>
      <Input id="name" />
      <Button>Guardar</Button>
    </Field>
  )
}
```

### Subpaths (cargar solo lo necesario)

Además del barrel `@doscientos/ui`, cada componente tiene su subpath y hay dos subpaths no visuales:

```ts
import { Button } from '@doscientos/ui/button' // un componente
import { useDebouncedValue, useClipboard } from '@doscientos/ui/hooks' // hooks (cliente)
import { cn, getTextMatchParts } from '@doscientos/ui/utils' // helpers puros, válidos en Server Components
```

`utils` no lleva `"use client"` ni depende de React; `hooks` y los componentes sí.

### Rangos de fechas

`DateRangePicker` ofrece un botón con calendario desplegable; `DateRangeCalendar` usa la misma selección para integrarla directamente en un filtro. Ambos se exportan desde `@doscientos/ui/date-range-picker` y necesitan únicamente los estilos del paquete.

Pasa `start` y `end` como fechas locales `YYYY-MM-DD` (el último día está incluido) o `''`. Los cambios se emiten al seleccionar, sin esperar al botón «Listo». Usa `allowOpenStart` y `allowOpenEnd` para habilitar límites abiertos, o `presets` para sustituir los atajos por los de tu aplicación.

`locale` usa el idioma de la aplicación para fechas y calendario. Incluye textos en español,
catalán e inglés. La aplicación puede reemplazar el texto visible y accesible con `labels`,
cambiar el texto de los atajos con `presetLabels` y elegir su orden con `presetKeys`.
Para otros idiomas, proporciona tus traducciones con esas mismas props. `formatSummary`
permite personalizar la frase del campo: recibe los dos límites ya formateados.

`clearable` añade una cruz al campo del selector cuando contiene al menos una fecha.
Limpia el rango sin abrir el calendario y usa `labels.clear` como texto visible en el
tooltip y accesible por teclado. No aparece con `isDisabled` o `isReadOnly`.

```tsx
<DateRangePicker
  label="Període de l’informe"
  locale="ca-ES"
  start={start}
  end={end}
  onChange={setRange}
  clearable
  labels={{ empty: 'Tria un període', done: 'Aplica' }}
  presetKeys={['today', 'thisWeek', 'thisMonth']}
  presetLabels={{ thisMonth: 'Mes en curs' }}
/>
```

Para fechas acotadas (por ejemplo, solicitudes), `minDate` y `maxDate` son límites
incluidos: deshabilitan días y atajos fuera de rango. `defaultMonth` permite abrir
en un mes distinto de hoy. Usa `monthYearSelect` junto a esos límites para
mostrar saltos directos de mes y año. `selectionMode="day"` guarda ambos límites
al elegir un día; los atajos pueden seguir configurando rangos. Ambos componentes
aceptan `isDisabled` para bloquear cambios y conservar la selección visible.

Al abrir `DateRangePicker`, el calendario flotante toma los tokens semánticos del
botón que lo abre, aunque el tema esté aplicado a un contenedor local. No hace falta
copiar el tema del cliente al documento para este selector. Los atajos personalizados
con una fecha imposible, límites fuera de rango o inicio posterior al fin se deshabilitan.

Los proyectos pueden definir los tokens semánticos en `:root` o `.dark` para aplicar la marca del cliente; no deben modificar los componentes. `@doscientos/ui` no sobrescribe esos tokens y usa los valores del tema del backoffice como fallback cuando falte alguno.

Además de los tokens shadcn habituales, el paquete expone capas de producto para evitar
que cada aplicación reconstruya el mismo dashboard: `canvas`, `sidebar`,
`surface-subtle` y `border-strong`. Los fallbacks ya producen una interfaz cálida y
monocroma; una marca puede redefinirlos mediante `--canvas`, `--sidebar`,
`--surface-subtle` y `--border-strong`.

## Recetas para pantallas y agentes

Empieza por los ejemplos interactivos de Storybook: **Application / Recipes / Interactive list**
(búsqueda, vacío y creación), **Settings form** y **Customer form** (validación y guardado),
y **Workspace dashboard** (navegación y métricas). Sus datos son ficticios: cada aplicación
debe conectar sus propias consultas, guardado, permisos y estados asíncronos.

Para una cabecera habitual, `PageHeader` acepta título, descripción y acciones sin
componer todos sus slots. Para una estructura especial, siguen disponibles
`PageHeaderHeading`, `PageHeaderTitle`, `PageHeaderDescription` y `PageHeaderActions`.

```tsx
<PageHeader
  heading="Clientes"
  description="Consulta y añade clientes."
  actions={<Button onPress={openCreate}>Nuevo cliente</Button>}
/>
```

Para los campos habituales, `TextField` y `TextareaField` incluyen etiqueta, descripción y
error accesibles. `value` / `onChange` trabajan con strings; también admiten `defaultValue`,
`name`, `required`, `disabled`, `readOnly`, `ref` y demás atributos nativos. `className` se
aplica al contenedor e `inputClassName` al control. Los `aria-describedby` adicionales se
combinan con la descripción y el error del campo.
`TextField` admite `prefix` y `suffix` para contenido estático, como divisas o unidades;
se vinculan como descripción del input. Los iconos decorativos deben llevar `aria-hidden`.

```tsx
<TextField label="Nombre" name="name" required value={name} onChange={setName} errorMessage={error} />
<TextareaField label="Notas" name="notes" value={notes} onChange={setNotes} />
<TextField label="Precio" prefix="€" suffix="por hora" />
```

`SearchField` ofrece búsqueda accesible con icono y botón de limpieza. Usa `label`,
`aria-label` o `aria-labelledby` para identificar la búsqueda; `clearLabel` permite
personalizar el nombre del botón. Admite `value` / `onChange`, `defaultValue`, `name`,
`inputRef`, `isDisabled` e `isReadOnly`. Para mostrar un error, combina `isInvalid` y
`errorMessage`. El componente no filtra ni consulta datos; usa `useDebouncedValue` en
la app si necesitas retrasar las peticiones.

```tsx
<SearchField aria-label="Buscar clientes" value={query} onChange={setQuery} />
```

Para una composición personalizada, `FormRow` puede generar el ID y proporcionar al control `required`, `aria-invalid` y
`aria-describedby` para la ayuda y el error. Distribuye las props sobre el control
etiquetable, no sobre un contenedor. Si necesitas un ID estable, pasa `htmlFor`.

```tsx
<FormRow label="Nombre" required description="Nombre legal." errorMessage={error}>
  {(controlProps) => <Input {...controlProps} name="name" />}
</FormRow>
```

También admite el child habitual con `htmlFor`, pero en ese caso la app debe pasar
el mismo `id` y conectar manualmente `aria-describedby`, `aria-invalid` y `required`.
Para controles compuestos como `Select`, usa su API de etiquetado propia, no esta
función para un input nativo. En cualquier receta conserva nombres accesibles y
comprueba teclado, estados de carga, error y vacío.

### Convenciones de API

- La ayuda de un campo es `description` y el mensaje de validación `errorMessage`.
- En acciones y diálogos, `isPending` y `pendingLabel` indican una operación en curso;
  para controles interactivos, `isDisabled` e `isInvalid` describen su estado.
  Los campos de texto y los inputs HTML nativos conservan `disabled`, `required` y `readOnly`;
  `Input` y `Textarea` conservan los eventos nativos, mientras que `TextField` y
  `TextareaField` entregan el string directamente en `onChange`.
- En `Select`, `Combobox`, `AutocompleteCombobox`, `MultiSelectCombobox` y
  `SegmentedControl`, la selección usa `value` / `onChange` o `defaultValue`.
  En comboboxes, `inputValue` / `onInputChange` controla por separado el texto buscado.
  La selección simple usa una clave o `null`; la múltiple, un array de claves.
  Los componentes de composición conservan también la API de React Aria.

`SelectField`, `AutocompleteCombobox` y `MultiSelectCombobox` comparten `items`,
`getItemKey`, `getItemLabel`, `label`, `description` y `errorMessage`. Usa
`SelectField` para una selección simple sin búsqueda; `Select` y sus slots permiten
personalizar la composición. Activa `isInvalid` para mostrar errores en controles
compuestos de React Aria.

Los dos autocompletados buscan localmente por `getItemLabel`, sin distinguir mayúsculas
ni tildes. A partir de cuatro caracteres toleran una inserción, omisión, sustitución o
intercambio de letras adyacentes. Ordenan primero coincidencias exactas, prefijos y
fragmentos, y después las aproximadas, conservando el orden original en cada grupo.
La sugerencia aceptable con Tab solo utiliza un prefijo literal, no una coincidencia
aproximada. `MultiSelectCombobox` admite un `defaultFilter` personalizado en modo fuzzy.
Para resultados filtrados por la aplicación o el servidor, usa `filterMode="external"`:
se muestran sin filtrar ni reordenar y se desactiva la sugerencia automática. Controla
la consulta con `inputValue` y `onInputChange`; la aplicación gestiona las peticiones,
los estados de carga y las respuestas obsoletas. El modo externo tiene prioridad sobre
`defaultFilter`. En selección múltiple, las etiquetas elegidas se conservan aunque ya no
aparezcan en los resultados; para mostrar valores iniciales, sus items deben haberse
recibido al menos una vez. `GlobalSearch` recibe resultados ya filtrados.

```tsx
<SelectField
  label="Cliente"
  items={clients}
  getItemKey={(item) => item.id}
  getItemLabel={(item) => item.name}
  value={clientId}
  onChange={setClientId}
/>
```

Con resultados externos, pasa la consulta y los resultados que gestiona la aplicación:

```tsx
<AutocompleteCombobox
  label="Cliente"
  items={results}
  getItemKey={(item) => item.id}
  getItemLabel={(item) => item.name}
  filterMode="external"
  inputValue={query}
  onInputChange={setQuery}
/>
```

## Diálogos y controles cómodos por defecto

`Dialog` y `DialogContent` usan `size="md"` (máximo 32rem / 512px), sin depender de
breakpoints ni de los tokens de ancho de la aplicación. Conservan un margen de 16px
en móvil y desplazan el contenido largo dentro del panel, limitado por `100dvh`.

- Tamaños: `sm` (24rem), `md` (32rem), `lg` (42rem), `xl` (56rem) y `full` (ancho disponible).
- Usa `size="lg"` para formularios amplios y `full` solo cuando la tarea lo necesite;
  `className` sigue permitiendo overrides explícitos.
- Incluye `DialogTitle` y, cuando aporte contexto, `DialogDescription`. Ambos se
  vinculan al diálogo para lectores de pantalla; el cierre no invade el encabezado.
- `isDismissable={false}` evita cerrar al pulsar fuera. `isKeyboardDismissDisabled`
  bloquea Escape; resérvalo para operaciones que realmente no puedan interrumpirse.
- `AlertDialog` no cierra al pulsar fuera. `AlertDialogCancel` y `ConfirmDialog`
  enfocan la cancelación inicialmente; `ConfirmDialog` conserva el estado pendiente.
- `Input`, `Textarea` y `ComboboxInput` comparten foco, error y estados deshabilitados.
  El texto es de 16px en viewports estrechos para evitar el zoom automático de iOS.
- En viewports estrechos, los botones normales, grandes y de icono normal/grande
  alcanzan 44px. Los tamaños compactos explícitos se conservan.

Storybook: **Components / Overlays / Dialog / Default Open**, **Sizes** y **Long Content**.

## Formularios modales y selección reutilizable

Tres patrones de bajo coste componiendo las primitives existentes, sin dependencias nuevas:

- `FormDialog`: título, descripción, formulario nativo, cancelación y `SubmitButton`.
  Recibe `open`, `onOpenChange`, `onSubmit` y los campos como `children`.
  Previene la navegación del submit, conserva validación HTML y entrega el evento
  para leer `FormData`. La app guarda, muestra errores y cierra **solo tras el éxito**.
- `isPending` bloquea submit, cancelación, cierre, Escape y clicks fuera mientras se
  guarda. `isSubmitDisabled` solo bloquea el submit; `pendingLabel`, `submitLabel` y
  `cancelLabel` permiten adaptar el copy. Pasa el estado pendiente de tu acción.
- Conserva el ancho compacto de `Dialog`; usa `size` y `bodyClassName` para ampliar
  o distribuir campos. `formProps` permite `ref`, `id`, `noValidate` y atributos
  nativos. Para forms con `action` de React, compón `Dialog` y `SubmitButton` directamente.
- El cierre al pulsar fuera es opt-in (`isDismissable`). Pasa `isDirty` para pedir
  confirmación antes de cerrar por Cancelar, Escape, la × o fuera. La app controla
  ese estado: puede usar `useFormDirty` con `formProps.ref` para controles nativos
  con `name`, o su propio estado para controles complejos. `discardConfirmation`
  permite personalizar los textos. El cierre tras guardar sigue siendo responsabilidad de la app.
- En formularios largos se desplazan los campos; título y acciones permanecen visibles.
- `SegmentedControl` + `SegmentedControlItem`: elección única con `value`,
  `defaultValue` y `onChange`; cada segmento lleva `value`. Usa un `aria-label`
  para el grupo y texto o un nombre accesible para cada opción. Soporta flechas,
  orientación vertical, `name` para formularios, disabled y read-only.
- Usa `Tabs` para paneles asociados y `ButtonGroup` para acciones independientes;
  el segmented control se reserva para pocas opciones como vista o periodo.
- `MultiSelectCombobox`: recibe `items`, `getItemKey` y `getItemLabel`; selección
  controlada con `value` / `onChange` o inicial con `defaultValue` (arrays de claves).
  Reutiliza los slots del combobox; React Aria gestiona teclado y selección.
- Los seleccionados se muestran como tags eliminables con teclado y botones;
  `label` o `aria-label`, `description`, `errorMessage`, `emptyState`, `selectedLabel`
  y `removeLabel` adaptan contexto y copy. `removeLabel` es el verbo («Quitar»);
  React Aria añade el nombre de cada tag. Disabled y read-only impiden eliminar.
- `name` envía las claves como valores repetidos en `FormData`; `renderItem`
  personaliza las opciones sin meter entidades de negocio en el paquete.
  El filtrado es local: incluye también las opciones seleccionadas en `items`.
  Fetching, caché y adaptación de resultados remotos siguen en la aplicación.

### Adopción sin duplicidades

Al actualizar la dependencia publicada, sustituye el wrapper visual
`internal/projects/abaco/src/shared/ui/form-dialog.tsx` por un re-export o un adaptador
fino de `FormDialog`; conserva el grid de dos columnas con `bodyClassName`.
`EntityMultiCombobox` del backoffice puede quedarse como adaptador de datos e iconos
de dominio sobre `MultiSelectCombobox`, eliminando su implementación de selección.
No copies estos componentes a cada frontend ni migres imports antes de disponer de
una versión del paquete que los exporte.

Storybook: **Components / Forms / FormDialog**, **SegmentedControl** y **MultiSelectCombobox**.

## Iconos de estado en badges

`Badge` y `BadgeLink` incluyen un icono decorativo según `variant`: `success` → check,
`warning` → reloj, `info` → información, `danger`/`destructive` → alerta. Las variantes
de categoría (`default`, `secondary`, `neutral`, `outline`, `ghost`, `link`) no añaden icono.

```tsx
<Badge variant="info">Emitida</Badge>
<Badge variant="success">Verifactu · Aceptada</Badge>
<Badge variant="success" icon={<ShieldCheck />}>Verificada</Badge>
<Badge variant="warning" icon={false}>Revisión</Badge>
```

Omitir `icon` (o pasar `undefined`) usa el predeterminado. `false` y `null` lo ocultan.
Un elemento lo sustituye; también funciona en variantes neutras. El icono es decorativo
y no altera el nombre accesible: conserva el estado en el texto y evita controles
interactivos dentro de `icon`. Storybook: **Components / Data Display / Badge / Icon Overrides**.

Al actualizar consumidores: elimina los iconos de estado insertados manualmente en
`children`, pásalos por `icon` si son específicos del dominio, o usa `icon={false}`
para conservar una composición anterior. En el backoffice, al instalar la nueva
versión, elimina el mapa local de iconos de `StatusBadge`: su `...rest` ya propagará
`icon` y el paquete resolverá el predeterminado. Actualiza dependencia y wrapper juntos.

## Sugerencias y autocompletado

El combobox es composable: la aplicación controla datos, peticiones y caché; la UI resuelve el teclado, foco, filtrado, popup y selección accesible. `HighlightMatch` mantiene el texto original y encuentra coincidencias aunque cambien mayúsculas o acentos.

```tsx
<Combobox items={clients} inputValue={query} onInputChange={setQuery}>
  <ComboboxInput placeholder="Busca un cliente…" />
  <ComboboxContent>
    <ComboboxList emptyState="Sin resultados.">
      {(client) => (
        <ComboboxItem id={client.id} textValue={client.name}>
          <HighlightMatch text={client.name} query={query} />
        </ComboboxItem>
      )}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
```

## Patrones de aplicación

Las primitivas de composición no conocen rutas, entidades ni transporte: cada frontend conserva esos detalles y reutiliza una UI accesible.

- `FilterBar`, `FilterGroup`, `ActiveFilters` y `FilterChip`: toolbar de filtros. Combínalos con `updateSearchParams`; la app decide cómo escribir la URL.
- `SelectionToolbar`: muestra selección masiva mediante `count` y recibe las acciones como `children`.
- `DescriptionList`, `DescriptionItem`, `DescriptionTerm` y `DescriptionDetails`: detalles semánticos de solo lectura con `dl`/`dt`/`dd`.
- `DataViewState`: estado vacío, de carga o recuperable de una vista de datos; compón título, descripción y acciones.
- `DetailDrawer`: marco de drawer para fichas; pasa `title` y `description`, y compón `DetailDrawerBody` y `DetailDrawerFooter` según necesites.
- `SectionHeader`: cabecera de panel con heading y acciones; `PageHeader` se reserva para el `h1` de una página.
- `PageStack`: ritmo vertical compartido entre la cabecera y las secciones de una página.
- `MetricGrid` y `MetricCard`: grid responsive de KPIs. `MetricCard` admite `loading`, `trend`, `delta`, `action`, `visual` y `footer`; el gráfico sigue siendo responsabilidad de la app.
- `BrandMark`: lockup de producto consistente para headers y sidebars.
- `Eyebrow`: label editorial de sección para navegación y agrupaciones de contenido.
- `AppShellSidebarHeader`, `AppShellSidebarContent` y `AppShellSidebarFooter`: slots para construir la sidebar tipo workspace con marca arriba, navegación desplazable y utilidades/perfil fijados abajo.
- `AppShell variant="inset"`: enmarca el producto sobre `canvas` en escritorio, como en herramientas SaaS editoriales, sin alterar el layout móvil.
- `SidebarWorkspace` y `SidebarProfile`: resuelven el selector de espacio y la cuenta fijada al pie; `Sidebar` también se puede usar directamente como hijo de `AppShell`.
- `Card variant="flat"`, `CardToolbar`, `Toolbar variant="surface|attached"` y `Table density="compact"`: permiten paneles de datos completos sin repetir clases de borde, sombra y densidad.

La story `Application/Recipes/Workspace dashboard` es la receta de referencia para
combinar estos componentes en una pantalla completa sin acoplar el paquete a un
dominio ni a una librería de gráficas.

### Tabla de datos y búsqueda global

- **`@doscientos/ui/data-table`**: define `DataTableColumn<T>[]`, prepara el modelo con
  `useDataTable({ columns, data, getRowId })` y pásalo a `<DataTable table={table} />`.
  Mantén estables `columns`, `data` y los ID. Proporciona `caption` o `aria-label`.
- Ordenación, filtros y paginación funcionan en local por defecto. Con datos del servidor,
  usa `manualSorting`, `manualFiltering` y `manualPagination` según corresponda, controla
  `state` y sus callbacks `on…Change`, y pasa `rowCount` o `pageCount`. La app resuelve la
  consulta y decide cuándo volver a la primera página. `renderPagination` sustituye el pie
  predeterminado, no el modelo de paginación.
- Para elegir columnas visibles, usa `useTableColumns(options, storageKey)` y pasa el
  resultado a `<TableColumnPicker columns={visibility} compactMobile />` en `TableToolbar`.
  Conecta `state: { columnVisibility: visibility.columnVisibility }` en `useDataTable`.
  En una tabla propia usa `visibility.visible` para las cabeceras y las celdas.
  Cada opción lleva `id` y `label`. Marca identificadores esenciales con `required: true`
  y datos secundarios con `initiallyHidden: true`. Incluye solo campos autorizados.
  Omite la clave para mantener la selección en memoria o usa una clave estable por app,
  organización, usuario y vista. Se guardan únicamente diferencias respecto a los valores
  iniciales. Ocultar campos no altera la consulta ni los permisos de exportación.
- Compón controles con `table.setGlobalFilter`, `column.toggleVisibility` o
  `table.setColumnOrder`. `createDataTableSelectionColumn` añade casillas de fila y de la
  página actual; pasa `getRowId` para conservar la selección al cambiar de página o datos.
  Los encabezados ordenables deben contener texto, no otros controles interactivos.
- **`@doscientos/ui/global-search`**: compón `GlobalSearch` dentro de un `Dialog` o en una
  página. Pasa `items` ya ordenados (`id`, `title` y los campos de tu app), `query`,
  `onQueryChange` y `onAction`. El componente no vuelve a filtrar. React Aria gestiona el
  teclado y el foco en la lista; la app gestiona peticiones, permisos, ranking, atajos
  globales, apertura y navegación. Usa `status`, `loading` y `feedback` para comunicar
  los resultados y permitir reintentos sin ocultar resultados parciales.
- **Ábaco** puede sustituir el combobox artesanal del panel por el componente publicado,
  conservando `useSearchResults`, su diálogo, el pie de atajos y la navegación en `onAction`.
  Usa `focusOnMount={mode !== 'mobile'}` para enfocar el campo solo al abrir en escritorio.

Storybook: **Components / Data Display / DataTable** y **Components / Navigation / GlobalSearch**.

## Cabeceras de diálogos y paneles flotantes

Pasa `title` y, si aporta contexto, `description` a `Dialog`, `Drawer`, `AlertDialog`,
`Popover`, `BottomSheet` o `ResponsiveDialog`. El paquete aplica la tipografía y el
espaciado, y usa la cabecera como nombre y descripción accesibles. Usa
`headerClassName` si necesitas ajustar la cabecera sin modificar el contenido.

```tsx
<Dialog trigger="Editar" title="Editar cliente" description="Actualiza sus datos.">
  <ClientForm />
</Dialog>
<Popover trigger="Ver estado" title="Cliente activo" description="Actualizado hace 2 minutos." />
```

Con `Dialog` también puedes omitir `trigger` y controlar la apertura con `open` y
`onOpenChange`. Para composición avanzada, pasa esas props de cabecera a
`DialogContent`, `DrawerContent`, `AlertDialogContent` o `PopoverContent`, o sigue
componiendo tu propia cabecera con las piezas existentes (sin duplicarla con las props).
En `Popover`, las props de cabecera activan un diálogo accesible. Omítelas si pasas
contenido con su propia semántica, como una lista de opciones o un diálogo personalizado.

Usa `ResponsiveDialog` para filtros, detalles y formularios cortos que deben abrirse
como diálogo centrado en escritorio y `BottomSheet` arrastrable en móvil. Pasa
`title`, `trigger` (texto o botón) y el contenido una sola vez. Puedes controlar
la apertura con `open` y `onOpenChange`, o usar `defaultOpen`. La presentación se
elige al abrir: si cambia el viewport mientras está abierto, no se desmonta el
contenido ni se pierde el foco. `DialogClose` funciona en ambas presentaciones.

La receta `Application/Recipes/Responsive filters` muestra un `Select` y un
`Popover` anidados. Usa `size` para configurar el ancho en escritorio y `peekHeight`
para añadir una altura inicial en móvil (px o longitud CSS); deja visibles el
título y el botón de cierre a esa altura. Si ocultas el botón de cierre con
`showCloseButton={false}`, incluye una acción de cierre en el contenido.
Para un panel exclusivamente móvil, usa `BottomSheet` con `BottomSheetTrigger`
y `Button` para restaurar el foco al cerrar.

Para acciones asíncronas, usa `Button` con `isPending` y `pendingLabel`: el botón
reserva espacio para el indicador, conserva el foco y bloquea nuevas pulsaciones.
`SubmitButton` aplica este patrón automáticamente al enviar un formulario.

## Estado asíncrono, errores y copia

- `useAsyncAction(action)` evita dobles ejecuciones mientras está pendiente y devuelve `run`, `status`, `isPending`, `data`, `error` y `reset`.
- `reset` no cancela peticiones y no oculta una operación pendiente. Cada ejecución
  limpia el resultado anterior para que un fallo no presente datos de un éxito antiguo.
- `useAutosave` serializa las escrituras de una instancia para que una petición
  antigua no termine sobrescribiendo la siguiente. `saveNow` cancela el debounce
  pendiente y fuerza un guardado explícito; los errores quedan en `status`/`error`.
  Usa datos inmutables y una instancia por documento (remonta con `key` al cambiar
  de entidad). El servidor todavía necesita control de versión para varios usuarios
  o pestañas; un timeout no prueba que una escritura remota no se haya confirmado.
  Al desmontar se descartan guardados en cola, no se cancelan escrituras ya enviadas.
- `ErrorBoundary` aporta fallback recuperable, `resetKeys` y `onError`; `AsyncBoundary` combina error boundary con `Suspense`.
- `fallback={null}` oculta el contenido explícitamente. Los errores lanzados que no
  sean instancias de `Error` se normalizan. No sustituye los errores de loaders,
  promesas o eventos: esos se gestionan en el router o en la acción correspondiente.
- `ErrorState` es el fallback visual componible. La aplicación inyecta su acción de reintento, no el paquete.
- `useClipboard` y `CopyButton` resuelven copia, feedback y errores sin acoplarse a Sileo; usa `onCopied` u `onCopyError` para analytics/toasts de producto.

## Query params sin router

`toSearchParams`, `updateSearchParams`, `readSearchParam`, `readSearchParamArray`, `readSearchParamInt` y `readSearchParamEnum` son funciones puras. Úsalas con el router de cada app:

```ts
const next = updateSearchParams(searchParams, { page: 1, status: ['active'], q: query })
router.replace(`?${next}`)
```

No añadas hooks de Next, React Router ni TanStack Router al paquete. Las stories documentan componentes visuales; los hooks y utilidades puras se documentan aquí y se cubren con pruebas unitarias.

## Contratos de estilos y navegación

- Los slots composables de Combobox conservan tanto clases estáticas como funciones
  `className(state)` de React Aria, combinándolas con los estilos base.
- `Pagination` normaliza página y vecinos; `siblingCount` se limita a 0–10 para no
  generar listas de botones sin límite. Estado visual y `aria-current` coinciden.
- Para que los overlays portaled hereden la marca y el tema, aplica los tokens y
  `.dark` en la raíz del documento, no solo en un contenedor del contenido.
- No hay integración con un router implícita: la aplicación configura navegación
  SPA mediante las APIs del router o del proveedor de React Aria según corresponda.
- Los resets de formulario, links y listas se limitan a elementos con `data-slot`
  dentro de la capa CSS `base`; no se impone Preflight global al consumidor.
- `--input` distingue límites necesarios de controles (3:1) de `--border`, reservado
  para separadores decorativos. Comprueba ambos temas si tu marca redefine `--input`.

### Calendar

`Calendar` es una composición de agenda, mes y horario semanal/diario; no es un
selector de fechas. Usa fechas locales, semana desde el lunes y eventos con `id`
único. `getItemLabel` da nombre accesible cuando `renderItem` no aporta texto.

- `onItemMove` habilita edición; `editable={false}` en un evento la bloquea.
- Alt + ↑/↓ mueve por `minuteStep`, Alt + RePág/AvPág cambia de día y Alt + ←/→
  cambia de recurso. El resultado se anuncia y se conserva el foco si sigue visible.
- La aplicación actualiza `items`, valida colisiones/permisos y decide persistencia.
  El componente conserva duración y no modifica las fechas recibidas.
- Usa `agenda` en móvil cuando sea preferible a desplazar el horario horizontalmente.
  No incluye recurrencia, resolución de solapes ni edición/redimensionado táctil.

## Desarrollo

- `pnpm quality`: formato, lint, tipos y tests; es el control del paquete en CI.
- `pnpm quality:quick`: formato y lint sin fixes; feedback rápido, no sustituye `quality`.
- `pnpm hooks:install`: activa el pre-commit nativo una vez por clon. Rehúsa reemplazar
  hooks existentes; no instala dependencias ni cambia Git global. Requiere Node/pnpm en
  PATH también en la GUI. El hook comprueba el árbol de trabajo completo, sin stash,
  staging automático, tests ni build. CI comprueba el contenido realmente subido.
- `pnpm test`: pruebas del contrato de empaquetado, unitarias y de renderizado.
- `pnpm test:storybook`: renderizado, accesibilidad e interacciones de todas las stories en Chromium.
- `node scripts/test-ui-matrix.mjs`: stories en claro/oscuro × escritorio/móvil,
  con informes JSON temporales y exit code fallido si falla alguna combinación.
- `pnpm exec vitest run --project unit --coverage`: cobertura de todo `src/components`, `src/patterns` y `src/foundations`,
  hooks y utilidades, incluidos archivos nunca importados. Stories, tests y barrels
  no inflan el informe. La representación de familias se comprueba por separado.
- `pnpm typecheck`: contrato TypeScript.
- `pnpm build`: distribución JS, tipos y CSS Tailwind compilado.
- `pnpm storybook`: catálogo local en el puerto 6006.
- `pnpm build-storybook`: sitio estático en `storybook-static/`, listo para publicar en `ui.doscientos.es`.

Storybook genera documentación automática para todo el catálogo y ofrece temas
claro/oscuro y viewports móvil, tablet y escritorio. Chromatic está configurado para
claro/oscuro en escritorio/móvil. Para activar el job
visual de CI, configura `CHROMATIC_PROJECT_TOKEN` como secreto del repositorio;
el valor se consume mediante el entorno y nunca se pasa como argumento del CLI.

### Criterio de stories

Cada componente público debe tener una story propia. Cuando apliquen, incluye
estado por defecto, variantes, disabled o read-only, error, carga o vacío,
contenido largo y viewport estrecho. Los controles interactivos deben añadir
un flujo `play` que cubra su comportamiento principal con teclado y foco.

Las stories deben usar datos ficticios y permanecer independientes de rutas,
APIs, autenticación y estado de producto.

Los [tiers y el contrato de calidad](./DESIGN-GUIDELINES.md#tiers-qué-reutilizar-y-dónde)
definen cuándo usar foundations, primitives, composiciones y recetas. Axe detecta
problemas automatizables, no certifica accesibilidad completa. Antes de entregar
una web, revisa manualmente teclado, foco, zoom, contenido largo y lector de pantalla
con sus colores de marca reales.

## Criterio de crecimiento

Un componente entra cuando ya resuelve dos contextos reales o una necesidad transversal de accesibilidad. No se incorporan entidades de negocio, consultas, rutas ni variaciones visuales exclusivas de un cliente.

## Releases

Cada push directo a `main` valida el paquete, incrementa automáticamente la
versión de parche, crea el commit y tag `vX.Y.Z`, y publica ese artefacto en npm
con Trusted Publishing y provenance. No modifiques `version` manualmente.

Antes de activar este flujo, `modules/ui` debe vivir en su propio repositorio
GitHub y el publisher de npm debe vincular ese repositorio con
`.github/workflows/release.yml`. Los workflows ya están incluidos para que se
activen al trasladar el módulo a ese repositorio; no hace falta guardar un token
de npm en GitHub.

Proteged `main` para exigir CI. El commit de versión se realiza con
`github-actions[bot]` y el workflow lo ignora para evitar un ciclo de publicación.

## Licencia y crédito

Licencia propia [DAL v1.0](./LICENSE): uso gratuito, también comercial, instalando el paquete desde npm sin modificarlo, a cambio de dar crédito visible a Doscientos (por ejemplo: «Built with @doscientos/ui by Doscientos — https://doscientos.es»). No se permite modificar, redistribuir ni ofrecer el paquete como servicio. Las versiones publicadas antes bajo MIT siguen siendo MIT.

## Listados operativos

El ejemplo de facturas de Storybook combina filtros, columnas y vistas con una tabla
HTML nativa. Los controles se importan desde `@doscientos/ui/data-table`.

```tsx
const fields = [
  { id: 'client', label: 'Cliente', type: 'text' },
  { id: 'amount', label: 'Importe', type: 'number' },
  { id: 'paid', label: 'Pagada', type: 'boolean' },
] as const

function InvoiceFilters({
  params,
  replace,
}: {
  params: URLSearchParams
  replace: (params: URLSearchParams) => void
}) {
  const filters = useTableQuery(fields, params, replace, { prefix: 'invoices.', pageKey: 'page' })
  return <DataTableToolbar {...filters} debounceMs={250} />
}
```

- El router proporciona los parámetros actuales, también al navegar hacia atrás.
  Cada cambio conserva los parámetros ajenos y reinicia la página. Dentro de la barra,
  Ctrl/Cmd + K enfoca la búsqueda. La aplicación decide si guarda la consulta en la URL.
- Para datos locales, `filterTableRows` recibe un lector de valores por ID. Combina
  columnas con Y y opciones de una misma columna con O. Los rangos incluyen ambos
  extremos. Las fechas son días ISO y los importes son números sin formato.
  En servidor envía la consulta y valida campos, tipos y permisos antes de filtrar.
- `DataTableColumnFilter` se puede colocar en la barra o en `renderColumnAction`.
  Usa `choice` para estados y catálogos con identificadores. Para búsquedas remotas
  usa `EntityPicker` con `search(term, signal)` y `scopeKey` por organización. Para periodos con atajos usa `DateRangePicker`.
- `TableLayoutMenu` controla densidad, anchos de 80 a 640 px, orden por arrastre o
  botones y una columna fija en cada extremo desde escritorio. Pasa el mismo `layout`
  a `DataTable` y el resultado de `tableColumnOrder(ids, layout)` a `state.columnOrder`.
  Incluye los ID técnicos, como selección, en la lista de ID de la tabla.
- `stickyHeader` limita el alto del contenedor. Para cientos de filas uniformes usa
  `virtualRows={{ rowHeight: 54, viewportHeight: 480 }}` con la altura real de fila.
  El recorte se aplica a la página actual. Para contenido variable o navegación por
  teclado entre controles de todas las filas, usa paginación sin virtualización.
- `DataTableSavedViews` conserva búsquedas y filtros en el navegador. La persistencia
  es opcional. Evita guardar búsquedas sensibles en dispositivos compartidos.
- `ExportMenu` permite CSV, XLSX y PDF por página, resultados filtrados, selección o
  listado completo. La aplicación genera la descarga. `BulkActions` distingue ID
  explícitos de todos los resultados con exclusiones. Cambia `queryKey` al modificar
  filtros, permisos u organización y limpia la selección. El servidor resuelve la
  consulta autorizada. El recuento mostrado es informativo.
- `MoneyField` usa unidades monetarias y `PercentageField` usa fracciones (0,21 para
  21 %). `NifField` comprueba la estructura de nueve caracteres, sin validar la letra.
  `PhoneField` admite prefijos internacionales. La aplicación valida los datos de dominio.
- `DataState` presenta carga, vacío, error recuperable, acceso denegado y contenido.
  `RecordDrawer` protege el cierre y bloquea la apertura del detalle mientras hay
  cambios pendientes. `UnsavedChangesGuard` protege la salida del navegador. La
  navegación interna requiere el bloqueo del router de la aplicación.

### Conectar el router una vez

Monta `TableQueryProvider` desde `@doscientos/ui/data-table` en la ruta o layout que
conoce los filtros. Los listados descendientes usan `useTableQuery(fields)`. La
firma explícita con parámetros y callback sigue funcionando y tiene prioridad.
El proveedor siempre lee la ubicación actual del router, también al volver atrás.
No instala listeners globales ni modifica el historial por su cuenta.

**TanStack Router y Start.** Si la ruta valida `q`, `state` (array de cadenas),
`page` y ordenación, conserva el objeto de búsqueda nativo. Declara las claves en
`validateSearch` y usa el tipo real de la ruta para validar los valores de escritura.

```tsx
function RouteLayout() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <TableQueryProvider
      router={{
        read: () => ({ search: search.q ?? '', filters: { state: search.state ?? [] } }),
        write: (next) => {
          void navigate({
            replace: true,
            resetScroll: false,
            search: (prev) => ({
              ...prev,
              q: next.search || undefined,
              state: next.filters.state,
              page: undefined,
            }),
          })
        },
      }}
    >
      <Invoices />
    </TableQueryProvider>
  )
}
```

Con claves propias, traduce solo las de la tabla. Para un enum escalar como
`estat` usa selección única y valida el valor antes de navegar. No conviertas
objetos de búsqueda anidados en cadenas. Para varias tablas, usa proveedores
por sección o discrimina por `prefix` dentro de `read` y `write`. El adaptador
tipado decide cómo reiniciar la página.

**Next App Router.** En un componente cliente que reciba `children` usa
`usePathname`, `useRouter` y `useSearchParams` de `next/navigation`. Mantén
el proveedor dentro del límite de Suspense que corresponda a ese listado.

```tsx
const pathname = usePathname()
const router = useRouter()
const params = useSearchParams()
return (
  <TableQueryProvider
    router={{
      params: params.toString(),
      replace: (next) => {
        const query = next.toString()
        router.replace(pathname + (query ? '?' + query : '') + window.location.hash, {
          scroll: false,
        })
      },
    }}
  >
    {children}
  </TableQueryProvider>
)
```

**React Router.** Con `const [params, setParams] = useSearchParams()`, pasa
`router={{ params, replace: (next) => setParams(next, { replace: true, preventScrollReset: true }) }}`.
Con parámetros planos, cada tabla de la misma página debe usar claves distintas,
por ejemplo `useTableQuery(fields, { prefix: 'invoices.', pageKey: 'invoices.page' })`.

## Listados y fichas de gestión

En el layout cliente, `DoscientosProvider` reúne locale, messages, currency, density, motion,
theme y el adaptador tableRouter descrito arriba. Todos son opcionales. Usa la misma entrada de
importación para el proveedor y sus consumidores. Para portales, aplica las variables de marca
en la raíz del documento. Los efectos de pulsación respetan la preferencia de movimiento reducido.

- `ResourceList` recibe una instancia de `useDataTable`. Define getRowId con una clave estable.
  Usa renderCard para móvil y conserva una acción accesible en cada tarjeta y fila. onRowOpen
  amplía el área pulsable de la fila. Incluye un botón o enlace para teclado. Marca los controles
  personalizados con data-row-action. El total de summary debe indicar si corresponde a la página
  o a todos los resultados filtrados.
- En `DataTableToolbar`, primaryCount agrupa filtros secundarios y showActiveFilters muestra los
  filtros aplicados. En `DataTableSavedViews`, persistSearch={false} excluye el texto libre al
  guardar nuevas vistas. Los demás filtros y presentation.snapshot se almacenan igualmente.
  Valida los datos en presentation.restore y evita guardar información sensible.
- `useTablePreferences(ids, { storageKey })` devuelve layout, columnOrder, onChange, setPageSize
  y reset. Conecta layout al listado y a TableLayoutMenu, columnOrder y paginación al estado de
  la tabla. Para la visibilidad usa otra clave con useTableColumns. Incluye aplicación, empresa,
  usuario y vista en cada clave. Omítela para trabajar en memoria. Usa allowEmpty únicamente
  cuando haya columnas fijas fuera del selector.
- `EntityDetail` admite navegación anterior y siguiente. Monta la ficha con key del registro y
  comunica isDirty e isPending desde el formulario. InlineEdit confirma con Intro y cancela con
  Escape. Comprueba los permisos y valida el cambio en el servidor.
- `FormErrorSummary` enlaza cada error con el id del control. Incrementa attempt al fallar el envío.
  `SyncIndicator` recibe el estado real de la aplicación. La conexión del navegador por sí sola
  no acredita un guardado. UnitField usa unidades de Intl y EmailListField recibe texto separado
  por comas.
- `FileDropzone`, `FileUploadList` e `ImportDialog` delegan en la aplicación la carga y persistencia.
  prepare(file, signal) valida el archivo y devuelve payload, rowCount, columns, rows y errors.
  Se muestran hasta 20 filas. Cualquier error bloquea onImport. Valida el archivo completo
  en el servidor antes de confirmar la operación.

Ejemplos interactivos en Storybook en ResourceList y las historias de attachments.

## Actividad y comparación de cambios

`ActivityTimeline` presenta eventos cronológicos, con autor (humano, servicio o IA), persona
en cuyo nombre actúa, contexto, resultado, fecha y diferencias expandibles. `ActivityActor`
y `ActivityOutcomeBadge` se pueden reutilizar en una tabla de escritorio. `FieldChanges`
es independiente y encaja en fichas, drawers y detalles, incluyendo marcadores sin valores.

```tsx
import { ActivityTimeline } from '@doscientos/ui/activity-timeline'
import { FieldChanges } from '@doscientos/ui/field-changes'

<ActivityTimeline
  events={[
    { id: 'evt-1', title: 'Actualizó la tarifa', occurredAt: '2026-12-20T11:42:00Z',
      actor: { name: 'Pol' }, outcome: 'success',
      changes: [{ id: 'price', label: 'Precio', before: '125,00 €', after: '140,00 €' }] },
  ]}
  timeZone="Europe/Madrid"
/>
<FieldChanges changes={[{ id: 'notes', label: 'Notas internas', changed: true }]} />
```

- El orden de eventos es el del consumidor. Agrupación por día en `timeZone` (por defecto UTC).
- Valores exactos como strings; `null`, ausente, vacío, cero y falso se distinguen.
  `formatValue` personaliza valores presentes; no convertir importes decimales a number.
- Usa `status` (loading/empty/error/denied/ready) y `onRetry`. En cualquier estado no ready
  se ocultan los eventos previos. Solo pasa `onLoadMore` si hay cursor disponible;
  `isLoadingMore` bloquea peticiones duplicadas y `loadMoreError` conserva la página visible.
- Las etiquetas de interfaz siguen `UiMessagesProvider` (es/ca/en); `labels` permite ajustes.
  Los títulos, nombres, ubicaciones y metadatos vienen resueltos, traducidos y autorizados por la app.
- Consulta **Application / Recipes / Activity history** en Storybook: vista personal/equipo,
  filtros, detalle y tabla en escritorio/lista compacta en móvil. Es una receta con datos ficticios,
  no autoriza ni filtra datos remotos. Las apps usan su backend para permisos, búsqueda,
  filtros y cursores, y limpian el contexto al cambiar de usuario, empresa o permiso.
- No se introduce dependencia de Audit, Auth, Supabase ni router. No pasar payloads completos
  de auditoría directamente a la UI: mapear solo campos visibles.
