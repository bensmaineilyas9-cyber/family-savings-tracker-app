import type { Metadata } from 'next'
import { Fragment } from 'react'
import { CalendarCheck, Target, Users, Wallet } from 'lucide-react'
import { CommitmentForm } from '@/components/commitments/commitment-form'
import { MonthSwitcher } from '@/components/commitments/month-switcher'
import { MemberAvatar } from '@/components/member-avatar'
import { PageHeader } from '@/components/page-header'
import { ProgressBar } from '@/components/progress-bar'
import { StatCard } from '@/components/stat-card'
import { CommitmentStateBadge } from '@/components/status-badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Separator } from '@/components/ui/separator'
import { requireSession } from '@/lib/auth-session'
import { currentMonth, isValidMonthKey } from '@/lib/date'
import { percentOf } from '@/lib/format'
import { getI18n } from '@/lib/i18n/server'
import { getCommitmentProgress, getMonthTotals } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaCommitments') }
}

function progressTone(state: string) {
  if (state === 'partial' || state === 'pending_review') return 'warning' as const
  if (state === 'unpaid') return 'muted' as const
  return 'primary' as const
}

export default async function CommitmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  const { t, count, currency, formatNumber, monthLabel, monthLabelShort } = await getI18n()
  const session = await requireSession()
  const isAdmin = session.user.role === 'admin'
  const params = await searchParams
  const thisMonth = currentMonth()
  const month =
    isValidMonthKey(params.month) && params.month <= thisMonth ? params.month : thisMonth

  const [progress, totals] = await Promise.all([
    getCommitmentProgress(month),
    getMonthTotals(month),
  ])

  const isPast = month < thisMonth
  const expected = progress.reduce((sum, row) => sum + row.expected, 0)
  const pledges = progress.filter((row) => row.expected > 0)
  const declaredCount = pledges.filter((row) => row.declared).length
  const carriedCount = pledges.length - declaredCount
  const metCount = pledges.filter((row) => row.state === 'met').length
  const fulfillment = percentOf(totals.approved, expected)

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader title={t('metaCommitments')} description={t('commitmentsDesc')}>
        <MonthSwitcher month={month} currentMonth={thisMonth} />
      </PageHeader>

      <section aria-label={t('monthSummaryAria')} className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('totalExpected')}
          value={formatNumber(expected)}
          unit={currency}
          icon={Target}
          caption={t('declaredAndCarried', {
            declared: count(declaredCount, 'pledge'),
            carried: carriedCount,
          })}
        />
        <StatCard
          label={t('collected')}
          value={formatNumber(totals.approved)}
          unit={currency}
          icon={Wallet}
          caption={
            totals.pending > 0
              ? t('pendingApprovalAmount', { amount: formatNumber(totals.pending) })
              : `${count(totals.approvedCount, 'validatedPayment')}.`
          }
        />
        <StatCard
          label={t('fulfillmentRate')}
          value={`${fulfillment}%`}
          icon={CalendarCheck}
          caption={t('fulfillmentCaption', { met: metCount, total: pledges.length })}
        >
          <ProgressBar value={fulfillment} label={t('fulfillmentProgressLabel')} />
        </StatCard>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{t('commitmentsForMonth', { month: monthLabel(month) })}</CardTitle>
          <CardDescription>
            {isAdmin
              ? t('commitmentsTableDesc', { month: monthLabel(month) })
              : t('commitmentsTableDescMember', { month: monthLabel(month) })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {progress.length === 0 ? (
            <Empty className="border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users aria-hidden />
                </EmptyMedia>
                <EmptyTitle>{t('noActiveMembers')}</EmptyTitle>
                <EmptyDescription>{t('noActiveMembersDesc')}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col">
              {progress.map((row, index) => (
                <Fragment key={`${month}-${row.memberId}`}>
                  {index > 0 ? <Separator className="my-4" /> : null}
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
                    <div className="flex min-w-0 items-center gap-3 md:w-52 md:shrink-0">
                      <MemberAvatar
                        name={row.name}
                        avatarUrl={row.avatarUrl}
                        seed={row.memberId}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{row.name}</p>
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          <span className="text-sm font-medium text-foreground">
                            {formatNumber(row.paid)}
                          </span>{' '}
                          / {formatNumber(row.expected)} {currency}
                          {row.pending > 0 ? (
                            <span className="ms-2 text-warning">
                              {t('pendingInline', { amount: formatNumber(row.pending) })}
                            </span>
                          ) : null}
                        </span>
                        <CommitmentStateBadge state={row.state} isPast={isPast} />
                      </div>
                      <ProgressBar
                        value={row.percent}
                        tone={progressTone(row.state)}
                        label={t('commitmentAria', {
                          name: row.name,
                          percent: row.percent,
                        })}
                      />
                    </div>

                    {isAdmin ? (
                      <div className="md:shrink-0">
                        <CommitmentForm
                          memberId={row.memberId}
                          month={month}
                          expected={row.expected}
                          declared={row.declared}
                          sourceMonthLabel={
                            row.sourceMonth ? monthLabelShort(row.sourceMonth) : null
                          }
                        />
                      </div>
                    ) : null}
                  </div>
                </Fragment>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
