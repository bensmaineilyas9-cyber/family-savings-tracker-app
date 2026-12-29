import { cookies } from 'next/headers'
import { LOCALE_COOKIE, parseLocale, type Locale } from './config'
import { createI18n } from './index'

export async function getLocale(): Promise<Locale> {
  const store = await cookies()
  return parseLocale(store.get(LOCALE_COOKIE)?.value)
}

export async function getI18n() {
  return createI18n(await getLocale())
}
