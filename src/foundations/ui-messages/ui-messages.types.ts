/**
 * Built-in texts of the components, grouped by component. Spanish is the default; an app in
 * another language supplies a partial catalog once through {@link UiMessagesProvider}.
 */
export type UiMessages = {
  common: {
    cancel: string
    close: string
    confirm: string
    loading: string
    noResults: string
    search: string
    selectPlaceholder?: string
  }
  dialog: { close: string }
  bottomSheet: { expand: string }
  formDialog: {
    submit: string
    discardTitle: string
    discardDescription: string
    discardConfirm: string
    discardCancel: string
  }
  dataTable: {
    pagination: string
    previousPage?: string
    nextPage?: string
    previous: string
    next: string
    columns?: string
    visibleColumns?: string
    resetColumns?: string
    page: (page: number, pageCount: number | null) => string
  }
  metricCard: { loading: string }
  multiSelect: { selected: string; remove: string }
  searchField: { clear: string }
  table: { loading: string }
  workspaceShell: { mobileNavigation: string; searchAll: string }
  appShell: { mainNavigation: string }
  copyButton: { copy: string; copied: string }
  filterBar: { active: string; removeFilter: string; removeNamedFilter: (name: string) => string }
  globalSearch: { results: string; searching: string; empty: string }
  passwordInput: { show: string; hide: string }
  sidebar: { toggle: string; collapse: string; expand: string }
}

export type UiMessagesOverride = { [Group in keyof UiMessages]?: Partial<UiMessages[Group]> }
