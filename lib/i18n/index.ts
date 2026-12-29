import {
  formatDate,
  formatDayMonth,
  monthLabel,
  monthLabelShort,
} from '@/lib/date'
import { formatDZD, formatNumber } from '@/lib/format'
import { LOCALE_META, type Locale } from './config'
import {
  countLabel,
  dictionaries,
  type CountKind,
  type TranslationKey,
} from './dictionary'

export function createI18n(locale: Locale) {
  const meta = LOCALE_META[locale]
  const dictionary = dictionaries[locale]

  function t(key: TranslationKey, params?: Record<string, string | number>) {
    let value = dictionary[key]
    if (params) {
      for (const [name, replacement] of Object.entries(params)) {
        value = value.split(`{${name}}`).join(String(replacement))
      }
    }
    return value
  }

  return {
    locale,
    dir: meta.dir,
    currency: meta.currency,
    t,
    count: (count: number, kind: CountKind) => countLabel(locale, count, kind),
    formatNumber: (amount: number) => formatNumber(amount, locale),
    formatDZD: (amount: number) => formatDZD(amount, locale),
    monthLabel: (month: string) => monthLabel(month, locale),
    monthLabelShort: (month: string) => monthLabelShort(month, locale),
    formatDate: (dateKey: string) => formatDate(dateKey, locale),
    formatDayMonth: (dateKey: string) => formatDayMonth(dateKey, locale),
  }
}

export type I18n = ReturnType<typeof createI18n>
