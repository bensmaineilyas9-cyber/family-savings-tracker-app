import { Vault } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card'
import { getI18n } from '@/lib/i18n/server'

export async function SavingsHero({
  approved,
  withdrawn,
  pending,
  approvedCount,
  memberCount,
  firstMonth,
}: {
  approved: number
  withdrawn: number
  pending: number
  approvedCount: number
  memberCount: number
  firstMonth: string | null
}) {
  const { t, count, currency, formatDZD, formatNumber, monthLabel } = await getI18n()
  const total = Math.max(approved - withdrawn, 0)
  const allRecorded = total + pending
  const validatedWidth = allRecorded > 0 ? (total / allRecorded) * 100 : 100
  const pendingWidth = allRecorded > 0 ? (pending / allRecorded) * 100 : 0

  return (
    <Card className="ledger-rules gap-0 bg-primary text-primary-foreground ring-primary-foreground/10 lg:col-span-5">
      <CardHeader>
        <CardDescription className="flex items-center gap-2 text-sm text-primary-foreground/70">
          <Vault className="size-4" aria-hidden />
          {t('totalSavings')}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-8 pb-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-mono text-4xl font-medium tracking-tight tabular-nums sm:text-5xl">
            {formatNumber(total)}
          </span>
          <span className="text-lg text-primary-foreground/70">{currency}</span>
        </div>

        <div className="flex flex-col gap-3">
          <div
            role="img"
            aria-label={t('heroBarAria', {
              available: formatDZD(total),
              pending: formatDZD(pending),
            })}
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-primary-foreground/15"
          >
            {validatedWidth > 0 ? (
              <div
                className="h-full bg-primary-foreground/90"
                style={{ width: `${validatedWidth}%` }}
              />
            ) : null}
            {pendingWidth > 0 ? (
              <div className="h-full bg-chart-2" style={{ width: `${pendingWidth}%` }} />
            ) : null}
          </div>

          <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-primary-foreground/75">
            <div className="flex items-center gap-2">
              <dt className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-primary-foreground/90" />
                {t('netBalance')}
              </dt>
              <dd className="font-mono text-[13px] text-primary-foreground">
                {formatDZD(total)}
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-chart-3" />
                {t('totalWithdrawn')}
              </dt>
              <dd className="font-mono text-[13px] text-primary-foreground">
                {formatDZD(withdrawn)}
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-chart-2" />
                {t('pendingApproval')}
              </dt>
              <dd className="font-mono text-[13px] text-primary-foreground">
                {formatDZD(pending)}
              </dd>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-primary-foreground/65">
            {t('heroSummary', {
              contributions: count(approvedCount, 'validatedContribution'),
              members: count(memberCount, 'familyMember'),
              since: firstMonth ? t('heroSince', { month: monthLabel(firstMonth) }) : '',
            })}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
