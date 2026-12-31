'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2Icon, LogInIcon } from 'lucide-react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth-client'
import type { TranslationKey } from '@/lib/i18n/dictionary'

function loginErrorKey(error: unknown): TranslationKey {
  const maybe = (error ?? {}) as {
    code?: unknown
    status?: unknown
    body?: { code?: unknown }
  }
  const code =
    typeof maybe.code === 'string'
      ? maybe.code
      : typeof maybe.body?.code === 'string'
        ? maybe.body.code
        : ''
  if (code === 'BANNED_USER') return 'authAccountDisabled'
  if (
    code === 'INVALID_EMAIL_OR_PASSWORD' ||
    code === 'INVALID_EMAIL' ||
    code === 'INVALID_PASSWORD'
  ) {
    return 'authInvalidCredentials'
  }
  if (code === 'TOO_MANY_REQUESTS' || maybe.status === 429) {
    return 'authTooManyAttempts'
  }
  return 'authSignInFailed'
}

export function LoginForm() {
  const router = useRouter()
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail || !password) {
      setError(t('authInvalidCredentials'))
      return
    }

    startTransition(async () => {
      try {
        const result = await authClient.signIn.email({
          email: normalizedEmail,
          password,
        })

        if (result.error) {
          setError(t(loginErrorKey(result.error)))
          return
        }

        router.replace('/')
        router.refresh()
      } catch {
        setError(t('authSignInFailed'))
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="login-email">{t('emailLabel')}</FieldLabel>
          <Input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            className="text-start"
            maxLength={254}
            required
            autoFocus
            disabled={pending}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="login-password">{t('passwordLabel')}</FieldLabel>
          <Input
            id="login-password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            dir="ltr"
            className="text-start"
            maxLength={128}
            required
            disabled={pending}
          />
        </Field>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <Loader2Icon data-icon="inline-start" className="animate-spin" aria-hidden />
          ) : (
            <LogInIcon data-icon="inline-start" aria-hidden />
          )}
          {pending ? t('signingIn') : t('signIn')}
        </Button>
      </FieldGroup>
    </form>
  )
}
