'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  BanknoteIcon,
  FileTextIcon,
  LandmarkIcon,
  Loader2Icon,
  PlusIcon,
  TriangleAlertIcon,
  UploadIcon,
  XIcon,
} from 'lucide-react'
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
  FieldError,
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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { recordContribution } from '@/lib/actions'
import { todayKey } from '@/lib/date'
import { MAX_RECEIPT_BYTES } from '@/lib/receipt-limits'

type MemberOption = {
  id: number
  name: string
}

function isPdf(file: File) {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
}

function formatFileSize(bytes: number, kb: string, mb: string) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} ${kb}`
  return `${(bytes / (1024 * 1024)).toFixed(1)} ${mb}`
}

function ContributionForm({
  members,
  lockedMember,
  onDone,
}: {
  members: MemberOption[]
  lockedMember?: MemberOption
  onDone: () => void
}) {
  const router = useRouter()
  const { t } = useI18n()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const lockedMemberId = lockedMember ? String(lockedMember.id) : null
  const [memberId, setMemberId] = useState<string | null>(lockedMemberId)
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState(todayKey())
  const [method, setMethod] = useState<'cash' | 'transfer'>('cash')
  const [receipt, setReceipt] = useState<File | null>(null)
  const [receiptError, setReceiptError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleReceiptChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError(null)
    setReceiptError(null)

    if (!isPdf(file)) {
      setReceipt(null)
      setReceiptError(t('receiptNotPdf'))
      return
    }
    if (file.size > MAX_RECEIPT_BYTES) {
      setReceipt(null)
      setReceiptError(t('receiptTooLarge'))
      return
    }

    setReceipt(file)
  }

  function removeReceipt() {
    setReceipt(null)
    setReceiptError(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const effectiveMemberId = lockedMember ? lockedMember.id : memberId ? Number(memberId) : null
    if (!effectiveMemberId) {
      setError(t('chooseMemberError'))
      return
    }
    if (!/^\d+$/.test(amount.trim())) {
      setError(t('amountFormatError'))
      return
    }

    startTransition(async () => {
      const result = await recordContribution({
        memberId: effectiveMemberId,
        amount: amount.trim(),
        paidOn,
        method,
        receipt: receipt ?? undefined,
      })

      if (!result.ok) {
        setError(result.error)
        return
      }

      setMemberId(lockedMemberId)
      setAmount('')
      setPaidOn(todayKey())
      setMethod('cash')
      setReceipt(null)
      setReceiptError(null)
      if (fileInputRef.current) fileInputRef.current.value = ''

      toast.success(result.message)
      onDone()
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="contribution-member">{t('memberLabel')}</FieldLabel>
          {lockedMember ? (
            <>
              <Input
                id="contribution-member"
                value={lockedMember.name}
                readOnly
                aria-readonly="true"
                aria-describedby="contribution-member-help"
                className="bg-muted/50"
              />
              <FieldDescription id="contribution-member-help">
                {t('lockedMemberHelp')}
              </FieldDescription>
            </>
          ) : (
            <Select
              items={Object.fromEntries(
                members.map((member) => [String(member.id), member.name]),
              )}
              value={memberId}
              onValueChange={(value) => setMemberId(value ? String(value) : null)}
            >
              <SelectTrigger id="contribution-member" className="w-full">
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
          )}
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="contribution-amount">{t('amountLabel')}</FieldLabel>
            <Input
              id="contribution-amount"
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
            <FieldLabel htmlFor="contribution-date">{t('paymentDate')}</FieldLabel>
            <Input
              id="contribution-date"
              type="date"
              value={paidOn}
              max={todayKey()}
              onChange={(event) => setPaidOn(event.target.value)}
              className="font-mono"
              required
            />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="contribution-method">{t('paymentMethod')}</FieldLabel>
          <ToggleGroup
            id="contribution-method"
            variant="outline"
            spacing={0}
            value={[method]}
            onValueChange={(value) => {
              const next = value[0]
              if (next !== 'cash' && next !== 'transfer') return
              setMethod(next)
              setError(null)
              setReceiptError(null)
            }}
            className="w-full"
          >
            <ToggleGroupItem value="cash" className="flex-1">
              <BanknoteIcon aria-hidden data-icon="inline-start" />
              {t('methodCash')}
            </ToggleGroupItem>
            <ToggleGroupItem value="transfer" className="flex-1">
              <LandmarkIcon aria-hidden data-icon="inline-start" />
              {t('methodTransfer')}
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>

        <Field data-invalid={receiptError ? true : undefined}>
          <FieldLabel htmlFor="contribution-receipt">
            {t(method === 'transfer' ? 'receiptLabelTransfer' : 'receiptLabelCash')}{' '}
            <span className="font-normal text-muted-foreground">
              {t('optional')}
            </span>
          </FieldLabel>

          <input
            ref={fileInputRef}
            id="contribution-receipt"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={handleReceiptChange}
          />

          {receipt ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <FileTextIcon className="size-4 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{receipt.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(receipt.size, t('unitKb'), t('unitMb'))}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={t('receiptReplace')}
                  title={t('receiptReplace')}
                >
                  <UploadIcon aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={removeReceipt}
                  aria-label={t('receiptRemove')}
                  title={t('receiptRemove')}
                >
                  <XIcon aria-hidden />
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="h-auto w-full justify-center border-dashed py-3"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon data-icon="inline-start" aria-hidden />
              {t('receiptChoose')}
            </Button>
          )}

          <FieldDescription>
            {t(method === 'transfer' ? 'receiptHelpTransfer' : 'receiptHelpCash')}
          </FieldDescription>
          {method === 'transfer' && !receipt ? (
            <p className="flex items-start gap-1.5 rounded-md border border-warning/30 bg-warning/10 px-2.5 py-2 text-xs text-warning">
              <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>{t('receiptMissingWarning')}</span>
            </p>
          ) : null}
          {receiptError ? <FieldError>{receiptError}</FieldError> : null}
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
              <Loader2Icon data-icon="inline-start" className="animate-spin" aria-hidden />
            ) : null}
            {t('recordSubmit')}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}

export function RecordContributionButton({
  members,
  lockedMember,
}: {
  members: MemberOption[]
  lockedMember?: MemberOption
}) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        disabled={!lockedMember && members.length === 0}
      >
        <PlusIcon data-icon="inline-start" aria-hidden />
        {t('recordContribution')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('recordContribution')}</DialogTitle>
            <DialogDescription>{t('recordDesc')}</DialogDescription>
          </DialogHeader>
          <ContributionForm
            members={members}
            lockedMember={lockedMember}
            onDone={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
