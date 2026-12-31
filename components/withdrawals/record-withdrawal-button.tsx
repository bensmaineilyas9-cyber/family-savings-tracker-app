'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2Icon, PlusIcon } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { recordWithdrawal } from '@/lib/actions'
import { todayKey } from '@/lib/date'

export type WithdrawalMemberOption = {
  id: number
  name: string
  balance: number
}

function WithdrawalForm({
  members,
  onDone,
}: {
  members: WithdrawalMemberOption[]
  onDone: () => void
}) {
  const router = useRouter()
  const { t, formatDZD } = useI18n()
  const [memberId, setMemberId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [withdrawnOn, setWithdrawnOn] = useState(todayKey())
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const selectedMember = members.find((member) => String(member.id) === memberId)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!memberId) {
      setError(t('chooseWithdrawalMemberError'))
      return
    }
    if (!/^\d+$/.test(amount.trim())) {
      setError(t('amountFormatError'))
      return
    }

    startTransition(async () => {
      const result = await recordWithdrawal({
        memberId: Number(memberId),
        amount: amount.trim(),
        withdrawnOn,
        note,
      })

      if (!result.ok) {
        setError(result.error)
        return
      }

      setMemberId(null)
      setAmount('')
      setWithdrawnOn(todayKey())
      setNote('')
      toast.success(result.message)
      onDone()
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="withdrawal-member">{t('memberLabel')}</FieldLabel>
          <Select
            items={Object.fromEntries(
              members.map((member) => [String(member.id), member.name]),
            )}
            value={memberId}
            onValueChange={(value) => {
              setMemberId(value ? String(value) : null)
              setError(null)
            }}
          >
            <SelectTrigger id="withdrawal-member" className="w-full">
              <SelectValue placeholder={t('chooseMemberPlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {members.map((member) => (
                  <SelectItem key={member.id} value={String(member.id)}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {selectedMember ? (
            <FieldDescription>
              {t('withdrawalAvailableBalance', {
                amount: formatDZD(selectedMember.balance),
              })}
            </FieldDescription>
          ) : null}
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="withdrawal-amount">{t('amountLabel')}</FieldLabel>
            <Input
              id="withdrawal-amount"
              inputMode="numeric"
              autoComplete="off"
              placeholder={t('example10000')}
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/[^\d]/g, ''))}
              maxLength={9}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="withdrawal-date">{t('withdrawalDate')}</FieldLabel>
            <Input
              id="withdrawal-date"
              type="date"
              value={withdrawnOn}
              max={todayKey()}
              onChange={(event) => setWithdrawnOn(event.target.value)}
              className="font-mono"
              required
            />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="withdrawal-note">
            {t('withdrawalNote')}{' '}
            <span className="font-normal text-muted-foreground">{t('optional')}</span>
          </FieldLabel>
          <Textarea
            id="withdrawal-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t('withdrawalNotePlaceholder')}
            maxLength={240}
            rows={3}
          />
          <FieldDescription>{t('withdrawalNoteHelp')}</FieldDescription>
        </Field>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onDone} disabled={pending}>
            {t('cancel')}
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <Loader2Icon
                data-icon="inline-start"
                className="animate-spin"
                aria-hidden
              />
            ) : null}
            {t('recordWithdrawalSubmit')}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}

export function RecordWithdrawalButton({
  members,
}: {
  members: WithdrawalMemberOption[]
}) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        disabled={members.length === 0}
        title={members.length === 0 ? t('withdrawalNoBalance') : undefined}
      >
        <PlusIcon data-icon="inline-start" aria-hidden />
        {t('recordWithdrawal')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('recordWithdrawal')}</DialogTitle>
            <DialogDescription>{t('recordWithdrawalDesc')}</DialogDescription>
          </DialogHeader>
          <WithdrawalForm members={members} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
