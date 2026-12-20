/* oxlint-disable react/only-export-components -- The catalog, provider and hook form one public entrypoint. */
import { I18nProvider } from 'react-aria-components'

import { operations, translatedMessages, type UiLocale } from './locales'
export type { UiLocale } from './locales'
import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from 'react'

import type { UiMessages, UiMessagesOverride } from './ui-messages.types'
export type { UiMessages, UiMessagesOverride } from './ui-messages.types'

export const defaultUiMessages: UiMessages = {
  common: {
    cancel: 'Cancelar',
    close: 'Cerrar',
    confirm: 'Confirmar',
    loading: 'Cargando',
    noResults: 'No hay resultados.',
    search: 'Buscar',
    selectPlaceholder: 'Selecciona una opción',
  },
  dialog: { close: 'Cerrar diálogo' },
  bottomSheet: { expand: 'Expandir panel' },
  formDialog: {
    submit: 'Guardar',
    discardTitle: '¿Descartar los cambios?',
    discardDescription: 'Los cambios de este formulario todavía no se han guardado.',
    discardConfirm: 'Descartar cambios',
    discardCancel: 'Seguir editando',
  },
  dataTable: {
    pagination: 'Paginación',
    previousPage: 'Página anterior',
    nextPage: 'Página siguiente',
    previous: 'Anterior',
    next: 'Siguiente',
    columns: 'Columnas',
    visibleColumns: 'Columnas visibles',
    resetColumns: 'Restablecer columnas',
    page: (page, pageCount) =>
      pageCount === null ? `Página ${page}` : `Página ${page} de ${pageCount}`,
  },
  metricCard: { loading: 'Cargando métrica' },
  multiSelect: { selected: 'Opciones seleccionadas', remove: 'Quitar' },
  searchField: { clear: 'Borrar búsqueda' },
  table: { loading: 'Cargando…' },
  workspaceShell: {
    mobileNavigation: 'Navegación móvil',
    searchAll: 'Buscar y ver todas las secciones',
  },
  appShell: { mainNavigation: 'Navegación principal' },
  copyButton: { copy: 'Copiar', copied: 'Copiado' },
  filterBar: {
    active: 'Filtros activos',
    removeFilter: 'Quitar filtro',
    removeNamedFilter: (name) => `Quitar filtro: ${name}`,
  },
  globalSearch: {
    results: 'Resultados de búsqueda',
    searching: 'Buscando…',
    empty: 'No hay coincidencias.',
  },
  passwordInput: { show: 'Mostrar contraseña', hide: 'Ocultar contraseña' },
  sidebar: {
    toggle: 'Alternar navegación',
    collapse: 'Colapsar navegación',
    expand: 'Expandir navegación',
  },
}

/** Overlays `override` on `base` one group at a time, so a partial group keeps its other texts. */
function mergeMessages(base: UiMessages, override: UiMessagesOverride | undefined): UiMessages {
  if (!override) return base
  const merged: Record<string, unknown> = { ...base }
  for (const group of Object.keys(base) as (keyof UiMessages)[]) {
    merged[group] = { ...base[group], ...override[group] }
  }
  if (override.dataTable) {
    const labels = override.dataTable
    merged.dataTable = {
      ...base.dataTable,
      ...labels,
      previousPage: labels.previousPage ?? labels.previous ?? base.dataTable.previousPage,
      nextPage: labels.nextPage ?? labels.next ?? base.dataTable.nextPage,
    }
  }
  return merged as UiMessages
}

const UiMessagesContext = createContext<UiMessages>(defaultUiMessages)

export type UiMessagesProviderProps = {
  /** Texts to replace; anything omitted keeps the value from the parent provider or default. */
  messages?: UiMessagesOverride
  locale?: UiLocale
  children: ReactNode
}

/** Sets the language of the built-in component texts for everything below it. */
export function UiMessagesProvider({ locale, messages, children }: UiMessagesProviderProps) {
  const parent = useContext(UiMessagesContext)
  const value = useMemo(
    () => mergeMessages(locale ? catalogs[locale] : parent, messages),
    [locale, parent, messages],
  )
  if (locale)
    return (
      <I18nProvider locale={regions[locale]}>
        <LocaleContext.Provider value={locale}>
          <UiMessagesContext.Provider value={value}>{children}</UiMessagesContext.Provider>
        </LocaleContext.Provider>
      </I18nProvider>
    )
  return <UiMessagesContext.Provider value={value}>{children}</UiMessagesContext.Provider>
}

/** Texts for the current language; works without a provider using the defaults. */
export function useUiMessages(): UiMessages {
  return useContext(UiMessagesContext)
}

const catalogs = {
  es: defaultUiMessages,
  ca: translatedMessages('ca'),
  en: translatedMessages('en'),
}
const regions = { es: 'es-ES', ca: 'ca-ES', en: 'en-US' }
const LocaleContext = createContext<UiLocale>('es')
export function useUiLocale() {
  const locale = useContext(LocaleContext)
  return { locale, region: regions[locale], labels: operations[locale] }
}
export { useUiSettings, type UiSettings } from '../ui-settings'
import { TableQueryProvider } from '../table-query/table-query-provider'
import type { TableRouter } from '../table-query/table-router'
import { UiSettingsContext, useUiSettings, type UiSettings } from '../ui-settings'

export type UiTheme = Partial<
  Record<
    | 'primary'
    | 'primary-foreground'
    | 'ring'
    | 'radius'
    | 'background'
    | 'foreground'
    | 'border'
    | 'muted'
    | 'muted-foreground'
    | 'card'
    | 'card-foreground',
    string
  >
>
export type DoscientosProviderProps = Partial<UiSettings> & {
  children: ReactNode
  theme?: UiTheme
  locale?: UiLocale
  messages?: UiMessagesOverride
  tableRouter?: TableRouter
}

/** CSS overrides stay scoped to the subtree. For portals apply brand tokens at the document root. */
export function DoscientosProvider({
  children,
  locale,
  messages,
  theme,
  tableRouter,
  density,
  currency,
  motion,
}: DoscientosProviderProps) {
  const parent = useUiSettings()
  const settings = useMemo(
    () => ({
      density: density ?? parent.density,
      currency: currency ?? parent.currency,
      motion: motion ?? parent.motion,
    }),
    [density, currency, motion, parent],
  )
  const style: CSSProperties = Object.fromEntries(
    Object.entries(theme ?? {}).map(([name, value]) => ['--ui-' + name, value]),
  )
  const content = tableRouter ? (
    <TableQueryProvider router={tableRouter}>{children}</TableQueryProvider>
  ) : (
    children
  )
  return (
    <UiSettingsContext.Provider value={settings}>
      <UiMessagesProvider locale={locale} messages={messages}>
        <div
          data-slot="ui-provider"
          data-ui-motion={settings.motion}
          className="contents"
          style={style}
        >
          {content}
        </div>
      </UiMessagesProvider>
    </UiSettingsContext.Provider>
  )
}
