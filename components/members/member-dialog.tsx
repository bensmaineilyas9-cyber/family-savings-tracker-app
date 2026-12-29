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
  relation: string
  phone: string | null
  isActive: boolean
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

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '')
    const relation = String(form.get('relation') ?? '')
    const phone = String(form.get('phone') ?? '')
    const monthly = String(form.get('monthly') ?? '')

    setError(null)
    startTransition(async () => {
      const result =
        editing && member
          ? await updateMember({ id: member.id, name, relation, phone })
          : await createMember({
              name,
              relation,
              phone,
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

            <Field>
              <FieldLabel htmlFor="member-relation">{t('relation')}</FieldLabel>
              <Input
                id="member-relation"
                name="relation"
                defaultValue={member?.relation ?? ''}
                placeholder={t('relationPlaceholder')}
                maxLength={40}
                required
                autoComplete="off"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="member-phone">
                {t('phone')}{' '}
                <span className="font-normal text-muted-foreground">{t('optional')}</span>
              </FieldLabel>
              <Input
                id="member-phone"
                name="phone"
                type="tel"
                defaultValue={member?.phone ?? ''}
                placeholder="0550 12 34 56"
                maxLength={30}
                autoComplete="off"
              />
            </Field>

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
