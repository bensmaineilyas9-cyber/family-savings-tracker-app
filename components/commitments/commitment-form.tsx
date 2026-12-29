'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CheckIcon, Loader2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { saveCommitment } from '@/lib/actions'

const MAX_AMOUNT = 50_000_000

export function CommitmentForm({
  memberId,
  month,
  expected,
  declared,
  sourceMonthLabel,
}: {
  memberId: number
  month: string
  expected: number
  declared: boolean
  sourceMonthLabel: string | null
}) {
  const router = useRouter()
  const { t, currency } = useI18n()
  const [value, setValue] = useState(String(expected))
  const [pending, startTransition] = useTransition()

  const trimmed = value.trim()
  const parsed = /^\d+$/.test(trimmed) ? Number(trimmed) : null
  const valid = parsed !== null && parsed <= MAX_AMOUNT
  const dirty = parsed !== null && (!declared || parsed !== expected)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (parsed === null || !valid || !dirty || pending) return

    startTransition(async () => {
      const result = await saveCommitment({ memberId, month, amount: parsed })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(result.message)
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <label htmlFor={`commitment-${memberId}`} className="sr-only">
          {t('commitmentAmountAria')}
        </label>
        <div className="relative">
          <Input
            id={`commitment-${memberId}`}
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/[^\d]/g, ''))}
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={!valid || undefined}
            className="w-32 pe-11 text-end font-mono tabular-nums"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 end-2.5 flex items-center text-xs text-muted-foreground"
          >
            {currency}
          </span>
        </div>
        <Button
          type="submit"
          size="sm"
          variant={dirty ? 'default' : 'outline'}
          disabled={!dirty || !valid || pending}
        >
          {pending ? (
            <Loader2Icon data-icon="inline-start" className="animate-spin" aria-hidden />
          ) : !dirty ? (
            <CheckIcon data-icon="inline-start" aria-hidden />
          ) : null}
          {dirty ? t('save') : declared ? t('saved') : t('declarePledge')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {declared
          ? t('declaredThisMonth')
          : sourceMonthLabel
            ? t('carriedFrom', { sourceMonth: sourceMonthLabel })
            : t('noPledgeYet')}
      </p>
    </form>
  )
}
