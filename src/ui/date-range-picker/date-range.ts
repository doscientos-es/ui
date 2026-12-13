export type DateRangePreset = { label: string; start: string; end: string }

// Date-only values represent local calendar days, not UTC timestamps.
export function calendarDate(value: string): Date {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  date.setHours(12, 0, 0, 0)
  return date
}

export function dateValue(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function selectRangeDay(start: string, end: string, day: string) {
  if (!start || end) return { start: day, end: '' }
  return day < start ? { start: day, end: start } : { start, end: day }
}

function moveDays(value: string, days: number): string {
  const date = calendarDate(value)
  date.setDate(date.getDate() + days)
  return dateValue(date)
}

export function dateRangePresets(today: string): DateRangePreset[] {
  const monday = moveDays(today, -((calendarDate(today).getDay() + 6) % 7))
  const firstDay = `${today.slice(0, 7)}-01`
  const nextMonth = calendarDate(firstDay)
  nextMonth.setMonth(nextMonth.getMonth() + 1)
  const lastMonthEnd = moveDays(firstDay, -1)
  const yesterday = moveDays(today, -1)

  return [
    { label: 'Hoy', start: today, end: today },
    { label: 'Ayer', start: yesterday, end: yesterday },
    { label: 'Esta semana', start: monday, end: moveDays(monday, 6) },
    { label: 'Semana pasada', start: moveDays(monday, -7), end: moveDays(monday, -1) },
    { label: 'La semana que viene', start: moveDays(monday, 7), end: moveDays(monday, 13) },
    { label: 'Este mes', start: firstDay, end: moveDays(dateValue(nextMonth), -1) },
    { label: 'Mes pasado', start: `${lastMonthEnd.slice(0, 7)}-01`, end: lastMonthEnd },
  ]
}
