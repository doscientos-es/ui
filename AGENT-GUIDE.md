# Guía rápida de @doscientos/ui

Usa `@doscientos/ui` y sus subpaths, no importes React Aria directamente. Consulta
el README y Storybook para la API completa; sigue `DESIGN-GUIDELINES.md` para el diseño.
La app conserva las consultas, persistencia, permisos, navegación y estados de datos.

## Elegir componentes

- Texto: `TextField` o `TextareaField` con `label`, `description` y `errorMessage`.
  `TextField` acepta `prefix` / `suffix` estáticos, por ejemplo `€` o `por hora`.
  `value` / `onChange` usan strings; atributos y refs son nativos.
- Búsqueda libre: `SearchField` con `label` o nombre accesible, `value` / `onChange`
  y botón de borrado. No filtra datos. Para retrasar consultas, usa `useDebouncedValue`
  en la app y controla carga, errores y respuestas obsoletas.
- Selección: `SelectField` para una opción sin búsqueda; `AutocompleteCombobox` para
  búsqueda con selección única y `MultiSelectCombobox` para selección múltiple. Usa
  `items`, `getItemKey` y `getItemLabel`. Controla selección con `value` / `onChange`
  y, en comboboxes, la búsqueda con `inputValue` / `onInputChange`.
- Los comboboxes usan fuzzy local por defecto. Para resultados de servidor o filtrados
  por la app, usa `filterMode="external"`: no filtra ni reordena los resultados.
- Idioma: configura `UiMessagesProvider` una vez en la raíz. `SelectField` usa
  `common.selectPlaceholder` salvo que reciba `placeholder`. `Pagination` usa
  `dataTable.pagination`, `previousPage`, `nextPage` y `page(n, total)`. Cuando
  `total` es `null`, devuelve solo el nombre de la página, por ejemplo «Pàgina 2».
- Tablas: `useDataTable` y `DataTable`; pasa `loading`, `emptyContent` y etiquetas
  según el estado real. Para composición propia usa `Table` y sus componentes.
- Formularios modales: `FormDialog` gestiona la superficie y el estado `isPending`;
  la app valida, guarda, muestra errores y cierra después de guardar correctamente.
- Acciones: `Button` y `SubmitButton` admiten `isPending` / `pendingLabel`. Usa
  `FormRow` o los componentes de bajo nivel solo cuando necesites composición especial.

## Estructura de toda app nueva

- Usa `WorkspaceShell` como marco por defecto (el de Menos Líos): sidebar agrupada con
  buscador en escritorio; en móvil cabecera y barra inferior con hasta 4 destinos y la
  lupa como quinta pestaña. La app pasa `groups` (con `active` calculado desde su router),
  `brand`, `sidebarFooter`, `mobileHeaderActions` y `onSearch`, y monta su propio
  `GlobalSearch` dentro de un `Dialog`. No construyas sidebar ni barra móvil a mano.
- Enlaces con `href`; si la app usa un router cliente, envuelve con `RouterProvider`
  de React Aria para navegar sin recargar.

## Comprobar antes de entregar

- Da nombres accesibles a los controles y a los botones con solo iconos; marca los
  iconos decorativos con `aria-hidden`. Mantén asociados ayuda y errores.
- Comprueba teclado, foco y estados vacío, carga, error y deshabilitado.
- Usa los ejemplos de Storybook en **Application / Recipes** como referencia, no como
  implementación de persistencia: sus datos son ficticios.

## Listados y fichas

- Usa `UiMessagesProvider locale="ca"` para un producto en catalán. También admite
  `es` y `en`. Los textos explícitos de cada campo tienen prioridad.
- Para un listado consulta la historia `DataTable/Interactive`. Declara ID estables,
  columnas autorizadas, cabecera fija y un único `DataTableToolbar`. Para datos remotos
  usa `useTableQuery` con el router y filtra en el servidor antes de paginar.
- Separa las preferencias de columnas y las vistas guardadas. Si se permite persistir
  búsquedas, usa claves distintas por aplicación, organización, usuario y listado.
- `ExportMenu` y `BulkActions` reciben operaciones de la aplicación. Ofrece solo los
  formatos, alcances y acciones autorizados. Revalida permisos en cada petición.
- `RecordDrawer` abre la ficha lateral. Usa `isDirty` e `isPending` en edición.
  `FormDialog` ya protege el envío y permite confirmar el descarte de cambios.
- Para campos especializados importa `MoneyField`, `PercentageField`, `PhoneField`
  y `NifField` desde `@doscientos/ui/business-fields`. Usa `QuantityInput` para cantidades.

- Conecta `TableQueryProvider` en la ruta o layout común y usa `useTableQuery(fields)`.
  En TanStack Start o Router, adapta el objeto validado con `read` y `write` y conserva
  los parámetros ajenos mediante el actualizador funcional de navegación. En Next o
  React Router, usa `params` y `replace`. Hay ejemplos de las tres integraciones en README.

- Para listados adaptativos usa `ResourceList` con `renderCard`, `cardDensity="compact"` y `mobileView` controlado. Ofrece el cambio de vista en las acciones del listado; conserva la misma fila, filtros y paginación. La aplicación controla las preferencias y las etiquetas. Las tarjetas deben incluir sus propios enlaces y controles accesibles.

## Desarrollo de la librería

Consulta [la arquitectura interna](docs/architecture.md) en el repositorio y ejecuta `pnpm ui:list` para localizar los módulos. No copies implementaciones ni importes módulos internos del paquete.

## Actividad e historial

- Usa `ActivityTimeline` para el historial personal o de un registro y la lista móvil. En una
  tabla de equipo compón `ActivityActor`, `ActivityOutcomeBadge` y `FieldChanges` en la ficha
  lateral. La receta **Application / Recipes / Activity history** muestra los dos modos.
- Los permisos propio/equipo, filtros de persona/fecha/acción y paginación pertenecen a la app:
  no descargar actividad de terceros para filtrarla en el navegador. Si cambia acceso o tenant,
  limpiar los datos y cursores anteriores. Pasar `status="denied"` para ocultar cualquier dato
  previo y no mostrar controles que no estén autorizados.
- Distinguir actor directo de persona delegada; no inferir nombres ni incluir datos sensibles.
  Los marcadores `{ changed: true }` indican cambio sin sus valores originales.

## Catálogo generado para IA

Consulta `dist/llms.txt` y `dist/component-catalog.json` del paquete instalado.
La referencia completa está en `dist/llms-full.txt`; el Storybook publica estas referencias en su raíz.
La [guía de IA](docs/ai.md) explica el flujo y los límites del MCP.
