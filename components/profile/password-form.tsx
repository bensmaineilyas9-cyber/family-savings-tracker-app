'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { KeyRoundIcon, Loader2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { updateProfilePassword } from '@/lib/actions'

export function PasswordForm() {
  const router = useRouter()
  const { t } = useI18n()
  const formRef = useRef<HTMLFormElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const currentPassword = String(data.get('currentPassword') ?? '')
    const newPassword = String(data.get('newPassword') ?? '')
    const confirmPassword = String(data.get('confirmPassword') ?? '')

    setError(null)
    startTransition(async () => {
      try {
        const result = await updateProfilePassword({
          currentPassword,
          newPassword,
          confirmPassword,
        })

        if (!result.ok) {
          setError(result.error)
          return
        }

        formRef.current?.reset()
        toast.success(result.message)
        router.refresh()
      } catch {
        setError(t('errPasswordUpdate'))
      }
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="profile-current-password">
            {t('currentPassword')}
          </FieldLabel>
          <Input
            id="profile-current-password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            dir="ltr"
            className="text-start"
            maxLength={128}
            required
            disabled={pending}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="profile-new-password">
              {t('newPassword')}
            </FieldLabel>
            <Input
              id="profile-new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              dir="ltr"
              className="text-start"
              minLength={8}
              maxLength={128}
              required
              disabled={pending}
            />
            <FieldDescription>{t('passwordMinHelp')}</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-confirm-password">
              {t('confirmNewPassword')}
            </FieldLabel>
            <Input
              id="profile-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              dir="ltr"
              className="text-start"
              minLength={8}
              maxLength={128}
              required
              disabled={pending}
            />
          </Field>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? (
              <Loader2Icon
                data-icon="inline-start"
                className="animate-spin"
                aria-hidden
              />
            ) : (
              <KeyRoundIcon data-icon="inline-start" aria-hidden />
            )}
            {pending ? t('updatingPassword') : t('updatePassword')}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
