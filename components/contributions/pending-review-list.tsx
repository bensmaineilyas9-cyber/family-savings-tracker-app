'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  CalendarDaysIcon,
  CheckIcon,
  Loader2Icon,
  UserRoundCheckIcon,
  XIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/components/i18n-provider'
import { MemberAvatar } from '@/components/member-avatar'
import { MethodLabel } from '@/components/method-label'
import { ReceiptLink } from '@/components/receipt-link'
import { ReceiptMissingBadge } from '@/components/receipt-missing-badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { reviewContribution } from '@/lib/actions'

export type PendingContribution = {
  id: number
  memberId: number
  memberName: string
  relation: string
  amount: number
  paidOn: string
  method: string
  recipient: string
  reference: string | null
  receiptFilename: string | null
}

function RejectDialog({
  item,
  onClose,
}: {
  item: PendingContribution | null
  onClose: () => void
}) {
  const router = useRouter()
  const { t, formatDate, formatDZD } = useI18n()
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const open = item !== null

  function handleReject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!item) return
    setError(null)

    startTransition(async () => {
      const result = await reviewContribution({
        id: item.id,
        decision: 'rejected',
        note,
      })

      if (!result.ok) {
        setError(result.error)
        return
      }

      toast.success(result.message)
      setNote('')
      onClose()
      router.refresh()
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setNote('')
          setError(null)
          onClose()
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('rejectContributionTitle')}</DialogTitle>
          <DialogDescription>
            {item
              ? t('rejectContributionDesc', {
                  name: item.memberName,
                  amount: formatDZD(item.amount),
                  date: formatDate(item.paidOn),
                })
              : ''}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleReject}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="reject-note">
                {t('reasonLabel')}{' '}
                <span className="font-normal text-muted-foreground">{t('optional')}</span>
              </FieldLabel>
              <Textarea
                id="reject-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={t('rejectPlaceholder')}
                maxLength={240}
                rows={3}
              />
            </Field>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                {t('cancel')}
              </Button>
              <Button type="submit" variant="destructive" disabled={pending}>
                {pending ? (
                  <Loader2Icon data-icon="inline-start" className="animate-spin" aria-hidden />
                ) : null}
                {t('rejectSubmit')}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function PendingReviewList({ items }: { items: PendingContribution[] }) {
  const router = useRouter()
  const { t, formatDate, formatDZD } = useI18n()
  const [busyId, setBusyId] = useState<number | null>(null)
  const [rejectTarget, setRejectTarget] = useState<PendingContribution | null>(null)
  const [, startTransition] = useTransition()

  function validate(item: PendingContribution) {
    setBusyId(item.id)
    startTransition(async () => {
      const result = await reviewContribution({ id: item.id, decision: 'approved' })
      setBusyId(null)

      if (!result.ok) {
        toast.error(result.error)
        return
      }

      toast.success(result.message)
      router.refresh()
    })
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const busy = busyId === item.id
          return (
            <li
              key={item.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <MemberAvatar name={item.memberName} seed={item.memberId} />
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {item.memberName}{' '}
                    <span className="font-normal text-muted-foreground">· {item.relation}</span>
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDaysIcon className="size-3.5" aria-hidden />
                      {formatDate(item.paidOn)}
                    </span>
                    <MethodLabel method={item.method} />
                    <span className="inline-flex items-center gap-1.5">
                      <UserRoundCheckIcon className="size-3.5" aria-hidden />
                      {t('inlineReceivedBy', { name: item.recipient })}
                    </span>
                    {item.reference ? (
                      <span className={item.method === 'transfer' ? undefined : 'font-mono'}>
                        {t('inlineReference', { ref: item.reference })}
                      </span>
                    ) : null}
                    {item.receiptFilename ? (
                      <ReceiptLink
                        href={`/api/receipts/${item.id}`}
                        label={t('viewReceipt')}
                        ariaLabel={t('viewReceiptAria', {
                          name: item.memberName,
                          date: formatDate(item.paidOn),
                        })}
                      />
                    ) : item.method === 'transfer' ? (
                      <ReceiptMissingBadge label={t('receiptMissingBadge')} />
                    ) : null}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                <span className="font-mono text-lg font-medium tabular-nums">
                  {formatDZD(item.amount)}
                </span>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={() => validate(item)} disabled={busy}>
                    {busy ? (
                      <Loader2Icon
                        data-icon="inline-start"
                        className="animate-spin"
                        aria-hidden
                      />
                    ) : (
                      <CheckIcon data-icon="inline-start" aria-hidden />
                    )}
                    {t('approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setRejectTarget(item)}
                    disabled={busy}
                  >
                    <XIcon data-icon="inline-start" aria-hidden />
                    {t('reject')}
                  </Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <RejectDialog item={rejectTarget} onClose={() => setRejectTarget(null)} />
    </>
  )
}
