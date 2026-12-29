import { Fragment } from 'react'
import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight, Users } from 'lucide-react'
import { MemberAvatar } from '@/components/member-avatar'
import { ProgressBar } from '@/components/progress-bar'
import { CommitmentStateBadge } from '@/components/status-badge'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Separator } from '@/components/ui/separator'
import { getI18n } from '@/lib/i18n/server'
import type { CommitmentProgress } from '@/lib/queries'

function progressTone(state: CommitmentProgress['state']) {
  if (state === 'partial' || state === 'pending_review') return 'warning' as const
  if (state === 'unpaid') return 'muted' as const
  return 'primary' as const
}

export async function CommitmentProgressCard({
  rows,
  month,
  isPast,
}: {
  rows: CommitmentProgress[]
  month: string
  isPast: boolean
}) {
  const { t, dir, currency, formatNumber, monthLabel } = await getI18n()
  const Arrow = dir === 'rtl' ? ArrowUpLeft : ArrowUpRight

  return (
    <Card className="lg:col-span-7">
      <CardHeader>
        <CardTitle>{t('commitmentsProgress')}</CardTitle>
        <CardDescription>
          {t('commitmentsProgressDesc', { month: monthLabel(month) })}
        </CardDescription>
        <CardAction>
          <Link
            href="/commitments"
            className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t('viewCommitments')}
            <Arrow className="size-3.5" aria-hidden />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <Empty className="border border-dashed border-border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users aria-hidden />
              </EmptyMedia>
              <EmptyTitle>{t('noActiveMembersYet')}</EmptyTitle>
              <EmptyDescription>{t('noActiveMembersYetDesc')}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col">
            {rows.map((row, index) => (
              <Fragment key={row.memberId}>
                {index > 0 ? <Separator className="my-3.5" /> : null}
                <div className="flex items-center gap-3">
                  <MemberAvatar name={row.name} seed={row.memberId} />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{row.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {row.relation}
                        </p>
                      </div>
                      <div className="hidden shrink-0 sm:block">
                        <CommitmentStateBadge state={row.state} isPast={isPast} />
                      </div>
                    </div>

                    {row.expected > 0 ? (
                      <div className="flex flex-col gap-1.5">
                        <ProgressBar
                          value={row.percent}
                          tone={progressTone(row.state)}
                          label={t('monthlyProgressAria', {
                            name: row.name,
                            percent: row.percent,
                          })}
                        />
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="font-mono">
                            <span className="text-foreground">
                              {formatNumber(row.paid)}
                            </span>{' '}
                            / {formatNumber(row.expected)} {currency}
                            {row.pending > 0 ? (
                              <span className="ms-2 text-warning">
                                {t('pendingInline', { amount: formatNumber(row.pending) })}
                              </span>
                            ) : null}
                          </span>
                          <span className="font-mono">{row.percent}%</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">{t('noMonthlyPledge')}</p>
                    )}

                    <div className="sm:hidden">
                      <CommitmentStateBadge state={row.state} isPast={isPast} />
                    </div>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
