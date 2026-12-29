import { LOCALE_META, type Locale } from './i18n/config'

const numberFormatters = new Map<Locale, Intl.NumberFormat>()

function numberFormatter(locale: Locale) {
  let formatter = numberFormatters.get(locale)
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE_META[locale].numberLocale, {
      maximumFractionDigits: 0,
    })
    numberFormatters.set(locale, formatter)
  }
  return formatter
}

export function formatNumber(amount: number, locale: Locale = 'ar') {
  return numberFormatter(locale).format(amount)
}

export function formatDZD(amount: number, locale: Locale = 'ar') {
  return `${formatNumber(amount, locale)} ${LOCALE_META[locale].currency}`
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2)
  return `${parts[0][0]}${parts[parts.length - 1][0]}`
}

export function percentOf(part: number, whole: number) {
  if (whole <= 0) return 0
  return Math.min(100, Math.round((part / whole) * 100))
}
