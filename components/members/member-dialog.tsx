'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { createMember, updateMember } from '@/lib/actions'

export type MemberFormValues = {
  id: number
  name: string
  isActive: boolean
  loginEmail: string | null
}

export function MemberFormDialog({
  open,
  onOpenChange,
  member,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  member?: MemberFormValues
}) {
  const router = useRouter()
  const { t } = useI18n()
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const editing = Boolean(member)
  const hasExistingLogin = Boolean(member?.loginEmail)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '')
    const email = String(form.get('email') ?? '').trim()
    const monthly = String(form.get('monthly') ?? '')

    setError(null)
    startTransition(async () => {
      const result =
        editing && member
          ? await updateMember({ id: member.id, name, email })
          : await createMember({
              name,
              email,
              monthlyAmount: monthly === '' ? undefined : monthly,
            })

      if (!result.ok) {
        setError(result.error)
        return
      }

      toast.success(result.message)
      onOpenChange(false)
      router.refresh()
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? t('editMemberTitle', { name: member?.name ?? '' }) : t('addFamilyMember')}
          </DialogTitle>
          <DialogDescription>
            {editing ? t('editMemberDesc') : t('addMemberDesc')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="member-name">{t('fullName')}</FieldLabel>
              <Input
                id="member-name"
                name="name"
                defaultValue={member?.name ?? ''}
                placeholder={t('namePlaceholder')}
                maxLength={60}
                required
                autoComplete="off"
              />
            </Field>

            <div className="flex flex-col gap-4 border-t border-border pt-4">
              <p className="text-sm font-medium">{t('loginCredentials')}</p>

              <Field>
                <FieldLabel htmlFor="member-login-email">
                  {t('loginEmail')}
                  {!editing ? (
                    <span className="font-normal text-muted-foreground">
                      {t('required')}
                    </span>
                  ) : hasExistingLogin ? (
                    <span className="font-normal text-muted-foreground">
                      {t('required')}
                    </span>
                  ) : (
                    <span className="font-normal text-muted-foreground">
                      {t('optional')}
                    </span>
                  )}
                </FieldLabel>
                <Input
                  id="member-login-email"
                  name="email"
                  type="email"
                  defaultValue={member?.loginEmail ?? ''}
                  placeholder="name@example.com"
                  maxLength={254}
                  autoComplete="off"
                  dir="ltr"
                  className="text-start"
                  required={!editing || hasExistingLogin}
                />
                <FieldDescription>
                  {editing && !hasExistingLogin
                    ? t('loginEmailNoAccountHelp')
                    : t('loginEmailHelp')}
                </FieldDescription>
                {!editing || !hasExistingLogin ? (
                  <FieldDescription>{t('defaultPasswordHelp')}</FieldDescription>
                ) : null}
              </Field>
            </div>

            {!editing ? (
              <Field>
                <FieldLabel htmlFor="member-monthly">
                  {t('monthlyPledge')}{' '}
                  <span className="font-normal text-muted-foreground">
                    {t('monthlyPledgeCurrencyOptional')}
                  </span>
                </FieldLabel>
                <Input
                  id="member-monthly"
                  name="monthly"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder={t('example10000')}
                  maxLength={9}
                  autoComplete="off"
                />
                <FieldDescription>{t('monthlyHelp')}</FieldDescription>
              </Field>
            ) : null}

            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={pending}
              >
                {t('cancel')}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Loader2Icon data-icon="inline-start" className="animate-spin" aria-hidden />
                ) : null}
                {editing ? t('saveChanges') : t('addMemberSubmit')}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
