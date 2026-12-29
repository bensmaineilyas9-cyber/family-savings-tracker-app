import { LOCALE_META, type Locale } from './i18n/config'

const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/
const DATE_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatKeyDate(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`
}

export function isValidMonthKey(value: unknown): value is string {
  return typeof value === 'string' && MONTH_KEY_PATTERN.test(value)
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  )
}

export function monthOf(dateKey: string) {
  return dateKey.slice(0, 7)
}

export function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

export function todayKey() {
  const now = new Date()
  return formatKeyDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function addMonths(month: string, delta: number) {
  const [year, monthNumber] = month.split('-').map(Number)
  const shifted = new Date(year, monthNumber - 1 + delta, 1)
  return `${shifted.getFullYear()}-${pad(shifted.getMonth() + 1)}`
}

export function monthBounds(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(year, monthNumber, 0).getDate()
  return {
    start: formatKeyDate(year, monthNumber, 1),
    end: formatKeyDate(year, monthNumber, lastDay),
  }
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>()

function dateFormatter(locale: Locale, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}:${JSON.stringify(options)}`
  let formatter = dateFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(LOCALE_META[locale].dateLocale, {
      ...options,
      numberingSystem: 'latn',
    })
    dateFormatters.set(key, formatter)
  }
  return formatter
}

export function monthLabel(month: string, locale: Locale = 'ar') {
  const [year, monthNumber] = month.split('-').map(Number)
  return dateFormatter(locale, { month: 'long', year: 'numeric' }).format(
    new Date(year, monthNumber - 1, 1),
  )
}

export function monthLabelShort(month: string, locale: Locale = 'ar') {
  const [year, monthNumber] = month.split('-').map(Number)
  return dateFormatter(locale, { month: 'short', year: 'numeric' }).format(
    new Date(year, monthNumber - 1, 1),
  )
}

export function formatDate(dateKey: string, locale: Locale = 'ar') {
  const [year, month, day] = dateKey.split('-').map(Number)
  return dateFormatter(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(year, month - 1, day),
  )
}

export function formatDayMonth(dateKey: string, locale: Locale = 'ar') {
  const [year, month, day] = dateKey.split('-').map(Number)
  return dateFormatter(locale, { day: 'numeric', month: 'short' }).format(
    new Date(year, month - 1, day),
  )
}

export function recentMonths(count: number, from = currentMonth()) {
  return Array.from({ length: count }, (_, index) => addMonths(from, -index))
}
