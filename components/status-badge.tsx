'use client'

import { Badge } from '@/components/ui/badge'
import { useI18n } from '@/components/i18n-provider'
import type { TranslationKey } from '@/lib/i18n/dictionary'
import type { CommitmentState } from '@/lib/queries'
import { cn } from '@/lib/utils'

type Tone = 'success' | 'warning' | 'danger' | 'muted'

const TONE_CLASS: Record<Tone, string> = {
  success: 'border-success/25 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-destructive/25 bg-destructive/10 text-destructive',
  muted: 'border-border bg-muted text-muted-foreground',
}

function ToneBadge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <Badge variant="outline" className={cn('gap-1.5', TONE_CLASS[tone])}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </Badge>
  )
}

export function ContributionStatusBadge({ status }: { status: string }) {
  const { t } = useI18n()
  if (status === 'approved') return <ToneBadge tone="success">{t('statusApproved')}</ToneBadge>
  if (status === 'rejected') return <ToneBadge tone="danger">{t('statusRejected')}</ToneBadge>
  return <ToneBadge tone="warning">{t('statusPending')}</ToneBadge>
}

const STATE_META: Record<
  CommitmentState,
  { labelKey: TranslationKey; pastLabelKey?: TranslationKey; tone: Tone }
> = {
  met: { labelKey: 'commitmentMet', tone: 'success' },
  pending_review: { labelKey: 'commitmentPendingReview', tone: 'warning' },
  partial: { labelKey: 'commitmentPartial', tone: 'warning' },
  unpaid: { labelKey: 'commitmentUnpaid', pastLabelKey: 'commitmentMissed', tone: 'muted' },
  none: { labelKey: 'commitmentNone', tone: 'muted' },
}

export function CommitmentStateBadge({
  state,
  isPast = false,
}: {
  state: CommitmentState
  isPast?: boolean
}) {
  const { t } = useI18n()
  const meta = STATE_META[state]
  const labelKey = isPast && meta.pastLabelKey ? meta.pastLabelKey : meta.labelKey
  return <ToneBadge tone={meta.tone}>{t(labelKey)}</ToneBadge>
}
