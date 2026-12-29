'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  BanknoteIcon,
  CheckIcon,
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
import { recordContribution, scanReceiptRecipient } from '@/lib/actions'
import { todayKey } from '@/lib/date'
import { MAX_RECEIPT_BYTES } from '@/lib/receipt-limits'

type MemberOption = {
  id: number
  name: string
}

type ReceiptStatus = 'idle' | 'reading' | 'found' | 'not-found'

function isPdf(file: File) {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
}

function formatFileSize(bytes: number, kb: string, mb: string) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} ${kb}`
  return `${(bytes / (1024 * 1024)).toFixed(1)} ${mb}`
}

function ContributionForm({
  members,
  onDone,
}: {
  members: MemberOption[]
  onDone: () => void
}) {
  const router = useRouter()
  const { t } = useI18n()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const scanIdRef = useRef(0)
  const autoReferenceRef = useRef<string | null>(null)
  const [memberId, setMemberId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState(todayKey())
  const [method, setMethod] = useState<'cash' | 'transfer'>('cash')
  const [recipient, setRecipient] = useState('')
  const [reference, setReference] = useState('')
  const [receipt, setReceipt] = useState<File | null>(null)
  const [receiptError, setReceiptError] = useState<string | null>(null)
  const [receiptStatus, setReceiptStatus] = useState<ReceiptStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function scanReceipt(file: File) {
    const scanId = ++scanIdRef.current
    setReceiptStatus('reading')

    scanReceiptRecipient({ file })
      .then((result) => {
        if (scanIdRef.current !== scanId) return

        if (!result.ok) {
          setReceiptStatus('idle')
          setReceiptError(result.error)
          return
        }

        if (result.recipient) {
          const previousAuto = autoReferenceRef.current
          autoReferenceRef.current = result.recipient
          setReference((current) =>
            current.trim() === '' || current === previousAuto
              ? result.recipient!
              : current,
          )
          setReceiptStatus('found')
        } else {
          setReceiptStatus('not-found')
        }
      })
      .catch(() => {
        if (scanIdRef.current !== scanId) return
        setReceiptStatus('not-found')
      })
  }

  function resetAutoReference() {
    const previousAuto = autoReferenceRef.current
    autoReferenceRef.current = null
    if (previousAuto) {
      setReference((current) => (current === previousAuto ? '' : current))
    }
  }

  function handleReceiptChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError(null)
    setReceiptError(null)

    if (!isPdf(file)) {
      scanIdRef.current += 1
      setReceipt(null)
      setReceiptStatus('idle')
      setReceiptError(t('receiptNotPdf'))
      return
    }
    if (file.size > MAX_RECEIPT_BYTES) {
      scanIdRef.current += 1
      setReceipt(null)
      setReceiptStatus('idle')
      setReceiptError(t('receiptTooLarge'))
      return
    }

    resetAutoReference()
    setReceipt(file)

    if (method === 'transfer') {
      scanReceipt(file)
    } else {
      scanIdRef.current += 1
      setReceiptStatus('idle')
    }
  }

  function removeReceipt() {
    scanIdRef.current += 1
    resetAutoReference()
    setReceipt(null)
    setReceiptStatus('idle')
    setReceiptError(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!memberId) {
      setError(t('chooseMemberError'))
      return
    }
    if (!/^\d+$/.test(amount.trim())) {
      setError(t('amountFormatError'))
      return
    }
    if (method === 'transfer' && reference.trim().length < 2) {
      setError(t('errReferenceRequired'))
      return
    }

    startTransition(async () => {
      const result = await recordContribution({
        memberId: Number(memberId),
        amount: amount.trim(),
        paidOn,
        method,
        recipient,
        reference,
        receipt: receipt ?? undefined,
      })

      if (!result.ok) {
        setError(result.error)
        return
      }

      scanIdRef.current += 1
      autoReferenceRef.current = null
      setMemberId(null)
      setAmount('')
      setPaidOn(todayKey())
      setMethod('cash')
      setRecipient('')
      setReference('')
      setReceipt(null)
      setReceiptStatus('idle')
      setReceiptError(null)
      if (fileInputRef.current) fileInputRef.current.value = ''

      toast.success(result.message)
      onDone()
      router.refresh()
    })
  }

  const showReferenceRequired = method === 'transfer'

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="contribution-member">{t('memberLabel')}</FieldLabel>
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
              if (next === 'transfer' && receipt && receiptStatus === 'idle') {
                scanReceipt(receipt)
              }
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

          {receiptStatus === 'reading' ? (
            <p role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2Icon className="size-3.5 animate-spin" aria-hidden />
              {t('receiptScanning')}
            </p>
          ) : null}
          {receiptStatus === 'found' ? (
            <p role="status" className="flex items-center gap-1.5 text-xs text-primary">
              <CheckIcon className="size-3.5" aria-hidden />
              {t('receiptExtracted')}
            </p>
          ) : null}
          {receiptStatus === 'not-found' ? (
            <p role="status" className="text-xs text-muted-foreground">
              {t('receiptExtractFailed')}
            </p>
          ) : null}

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

        <Field>
          <FieldLabel htmlFor="contribution-recipient">{t('receivedBy')}</FieldLabel>
          <Input
            id="contribution-recipient"
            list="fund-member-names"
            placeholder={t('recipientPlaceholder')}
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            maxLength={80}
            autoComplete="off"
            required
          />
          <datalist id="fund-member-names">
            {members.map((member) => (
              <option key={member.id} value={member.name} />
            ))}
          </datalist>
        </Field>

        <Field>
          <FieldLabel htmlFor="contribution-reference">
            {t('referenceLabel')}{' '}
            <span className="font-normal text-muted-foreground">
              {t(showReferenceRequired ? 'required' : 'optional')}
            </span>
          </FieldLabel>
          <Input
            id="contribution-reference"
            placeholder={t(
              method === 'transfer'
                ? 'referencePlaceholderTransfer'
                : 'referencePlaceholderCash',
            )}
            value={reference}
            onChange={(event) => {
              setReference(event.target.value)
              autoReferenceRef.current = null
            }}
            maxLength={60}
            autoComplete="off"
            className={method === 'transfer' ? undefined : 'font-mono'}
          />
          <FieldDescription>
            {t(method === 'transfer' ? 'referenceHelpTransfer' : 'referenceHelpCash')}
          </FieldDescription>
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

export function RecordContributionButton({ members }: { members: MemberOption[] }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={members.length === 0}>
        <PlusIcon data-icon="inline-start" aria-hidden />
        {t('recordContribution')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('recordContribution')}</DialogTitle>
            <DialogDescription>{t('recordDesc')}</DialogDescription>
          </DialogHeader>
          <ContributionForm members={members} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
