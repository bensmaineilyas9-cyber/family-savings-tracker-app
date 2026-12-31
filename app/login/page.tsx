import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { HandCoins } from 'lucide-react'
import { LoginForm } from '@/components/auth/login-form'
import { LanguageSwitch } from '@/components/language-switch'
import { Card, CardContent } from '@/components/ui/card'
import { getAppSession } from '@/lib/auth-session'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaLogin') }
}

export default async function LoginPage() {
  const session = await getAppSession()
  if (session) redirect('/')

  const { t } = await getI18n()

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="absolute end-4 top-4">
        <LanguageSwitch />
      </div>

      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <HandCoins className="size-6" aria-hidden />
          </span>
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-primary">
              {t('appName')} · {t('appTagline')}
            </p>
            <h1 className="text-2xl font-semibold text-balance">{t('loginTitle')}</h1>
            <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
              {t('loginDesc')}
            </p>
          </div>
        </div>

        <Card>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          {t('loginNoRegistration')}
        </p>
      </div>
    </main>
  )
}
