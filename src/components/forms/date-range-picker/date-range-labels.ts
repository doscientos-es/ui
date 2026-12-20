export type DateRangePickerLabels = {
  from: string
  to: string
  empty: string
  unselected: string
  noStart: string
  noEnd: string
  shortcuts: string
  clear: string
  onlyBefore: string
  onlyAfter: string
  unknownEnd: string
  done: string
  previousMonth: string
  nextMonth: string
  navigation: string
  monthDropdown?: string
  yearDropdown?: string
  singleDayHint?: string
  firstDayHint: string
  lastDayHint: string
  today: string
  singleDay: string
  rangeStart: string
  rangeEnd: string
  selected: string
}

export type DateRangePresetKey =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'nextWeek'
  | 'thisMonth'
  | 'lastMonth'

export type DateRangePresetLabels = Record<DateRangePresetKey, string>

type CompleteDateRangePickerLabels = Required<DateRangePickerLabels>

const spanish: CompleteDateRangePickerLabels = {
  from: 'Desde',
  to: 'Hasta',
  empty: 'Selecciona fechas',
  unselected: 'Sin seleccionar',
  noStart: 'Sin inicio',
  noEnd: 'Sin fin',
  shortcuts: 'Atajos de fecha',
  clear: 'Limpiar fechas',
  onlyBefore: 'Filtrar solo hasta',
  onlyAfter: 'Filtrar solo desde',
  unknownEnd: 'Dejar fin desconocido',
  done: 'Listo',
  previousMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  navigation: 'Navegación del calendario',
  monthDropdown: 'Mes',
  yearDropdown: 'Año',
  singleDayHint: 'Elige un día.',
  firstDayHint: 'Elige el inicio y el fin del rango.',
  lastDayHint: 'Elige el último día. Repite el primero para un solo día.',
  today: 'hoy',
  singleDay: 'rango de un día',
  rangeStart: 'inicio del rango',
  rangeEnd: 'fin del rango',
  selected: 'seleccionado',
}

const catalan: CompleteDateRangePickerLabels = {
  from: 'Des de',
  to: 'Fins a',
  empty: 'Selecciona les dates',
  unselected: 'Sense seleccionar',
  noStart: 'Sense inici',
  noEnd: 'Sense fi',
  shortcuts: 'Dreceres de dates',
  clear: 'Neteja les dates',
  onlyBefore: 'Filtra només fins a',
  onlyAfter: 'Filtra només des de',
  unknownEnd: 'Deixa la fi sense especificar',
  done: 'Fet',
  previousMonth: 'Mes anterior',
  nextMonth: 'Mes següent',
  navigation: 'Navegació del calendari',
  monthDropdown: 'Mes',
  yearDropdown: 'Any',
  singleDayHint: 'Tria un dia.',
  firstDayHint: 'Tria l’inici i la fi del període.',
  lastDayHint: 'Tria l’últim dia. Repeteix el primer per seleccionar un sol dia.',
  today: 'avui',
  singleDay: 'període d’un dia',
  rangeStart: 'inici del període',
  rangeEnd: 'fi del període',
  selected: 'seleccionat',
}

const english: CompleteDateRangePickerLabels = {
  from: 'From',
  to: 'Until',
  empty: 'Select dates',
  unselected: 'Not selected',
  noStart: 'No start date',
  noEnd: 'No end date',
  shortcuts: 'Date shortcuts',
  clear: 'Clear dates',
  onlyBefore: 'Filter only until',
  onlyAfter: 'Filter only from',
  unknownEnd: 'Leave end date unspecified',
  done: 'Done',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  navigation: 'Calendar navigation',
  monthDropdown: 'Month',
  yearDropdown: 'Year',
  singleDayHint: 'Choose a day.',
  firstDayHint: 'Choose the start and end dates.',
  lastDayHint: 'Choose the last day. Choose the first day again for a single day.',
  today: 'today',
  singleDay: 'single-day range',
  rangeStart: 'start of range',
  rangeEnd: 'end of range',
  selected: 'selected',
}

const spanishPresets: DateRangePresetLabels = {
  today: 'Hoy',
  yesterday: 'Ayer',
  thisWeek: 'Esta semana',
  lastWeek: 'Semana pasada',
  nextWeek: 'La semana que viene',
  thisMonth: 'Este mes',
  lastMonth: 'Mes pasado',
}

const catalanPresets: DateRangePresetLabels = {
  today: 'Avui',
  yesterday: 'Ahir',
  thisWeek: 'Aquesta setmana',
  lastWeek: 'La setmana passada',
  nextWeek: 'La setmana vinent',
  thisMonth: 'Aquest mes',
  lastMonth: 'El mes passat',
}

const englishPresets: DateRangePresetLabels = {
  today: 'Today',
  yesterday: 'Yesterday',
  thisWeek: 'This week',
  lastWeek: 'Last week',
  nextWeek: 'Next week',
  thisMonth: 'This month',
  lastMonth: 'Last month',
}

export function dateRangeLabels(
  locale: string,
  labels?: Partial<DateRangePickerLabels>,
  presetLabels?: Partial<DateRangePresetLabels>,
) {
  const language = locale.split('-')[0]?.toLowerCase()
  const pack = language === 'ca' ? catalan : language === 'en' ? english : spanish
  const presets =
    language === 'ca' ? catalanPresets : language === 'en' ? englishPresets : spanishPresets
  return { ...pack, ...labels, presets: { ...presets, ...presetLabels } }
}
