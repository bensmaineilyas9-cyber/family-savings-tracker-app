export const LOCALES = ['ar', 'fr'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'ar'
export const LOCALE_COOKIE = 'locale'

type LocaleMeta = {
  dir: 'rtl' | 'ltr'
  label: string
  numberLocale: string
  dateLocale: string
  currency: string
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  ar: {
    dir: 'rtl',
    label: 'العربية',
    numberLocale: 'en-US',
    dateLocale: 'ar-DZ',
    currency: 'دج',
  },
  fr: {
    dir: 'ltr',
    label: 'Français',
    numberLocale: 'fr-FR',
    dateLocale: 'fr-FR',
    currency: 'DA',
  },
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}

export function parseLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE
}
