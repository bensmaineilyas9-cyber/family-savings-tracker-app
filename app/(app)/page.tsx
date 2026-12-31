import type { Metadata } from 'next'
import Link from 'next/link'
import {
  CalendarDays,
  CircleCheck,
  Clock3,
  PlusIcon,
  Target,
} from 'lucide-react'
import { CommitmentProgressCard } from '@/components/dashboard/commitment-progress-card'
import { MemberSharesCard } from '@/components/dashboard/member-shares-card'
import { RecentContributionsCard } from '@/components/dashboard/recent-contributions-card'
import { SavingsHero } from '@/components/dashboard/savings-hero'
import { StatCard } from '@/components/stat-card'
import { PageHeader } from '@/components/page-header'
import { ProgressBar } from '@/components/progress-bar'
import { buttonVariants } from '@/components/ui/button'
import { requireSession } from '@/lib/auth-session'
import { currentMonth } from '@/lib/date'
import { percentOf } from '@/lib/format'
import { getI18n } from '@/lib/i18n/server'
import {
  getCommitmentProgress,
  getFundTotals,
  getMembersWithStats,
  getMonthTotals,
  getRecentContributions,
} from '@/lib/queries'
import { cn } from '@/lib/utils'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaDashboard') }
}

export default async function DashboardPage() {
  await requireSession()
  const { t, count, currency, formatNumber, formatDZD, monthLabel } = await getI18n()
  const month = currentMonth()
  const [fund, monthTotals, progress, recent, members] = await Promise.all([
    getFundTotals(),
    getMonthTotals(month),
    getCommitmentProgress(month),
    getRecentContributions(5),
    getMembersWithStats(month),
  ])
  const activeMemberCount = members.filter((member) => member.isActive).length

  const expected = progress.reduce((sum, row) => sum + row.expected, 0)
  const pledges = progress.filter((row) => row.expected > 0)
  const metCount = pledges.filter((row) => row.state === 'met').length
  const fulfillment = percentOf(monthTotals.approved, expected)

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader
        eyebrow={monthLabel(month)}
        title={t('dashboardTitle')}
        description={t('dashboardDesc')}
      >
        <Link href="/contributions" className={cn(buttonVariants({ size: 'lg' }), 'h-9 px-3')}>
          <PlusIcon data-icon="inline-start" aria-hidden />
          {t('recordContribution')}
        </Link>
      </PageHeader>

      <section aria-label={t('fundOverviewAria')} className="grid gap-4 lg:grid-cols-12">
        <SavingsHero
          approved={fund.approved}
          withdrawn={fund.withdrawn}
          pending={fund.pending}
          approvedCount={fund.approvedCount}
          memberCount={activeMemberCount}
          firstMonth={fund.firstMonth}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <StatCard
            label={t('collectedThisMonth')}
            value={formatNumber(monthTotals.approved)}
            unit={currency}
            icon={CalendarDays}
            caption={
              monthTotals.pending > 0
                ? t('pendingAwaitingApproval', { amount: formatDZD(monthTotals.pending) })
                : t('validatedSoFar', { count: count(monthTotals.approvedCount, 'validatedPayment') })
            }
          />
          <StatCard
            label={t('expectedThisMonth')}
            value={formatNumber(expected)}
            unit={currency}
            icon={Target}
            caption={t('pledgesThisMonth', { count: count(pledges.length, 'pledge') })}
          />
          <StatCard
            label={t('fulfillmentRate')}
            value={`${fulfillment}%`}
            icon={CircleCheck}
            caption={t('fulfillmentCaption', { met: metCount, total: pledges.length })}
          >
            <ProgressBar value={fulfillment} label={t('fulfillmentProgressAria')} />
          </StatCard>
          <StatCard
            label={t('awaitingApproval')}
            value={formatNumber(fund.pending)}
            unit={currency}
            icon={Clock3}
            tone={fund.pendingCount > 0 ? 'warning' : 'default'}
            caption={
              fund.pendingCount > 0
                ? t('pendingReviewCount', { count: count(fund.pendingCount, 'contribution') })
                : t('nothingPending')
            }
          />
        </div>
      </section>

      <section aria-label={t('memberSharesAria')}>
        <MemberSharesCard members={members} total={fund.balance} />
      </section>

      <section aria-label={t('detailsAria')} className="grid gap-4 lg:grid-cols-12">
        <CommitmentProgressCard rows={progress} month={month} isPast={false} />
        <RecentContributionsCard rows={recent} />
      </section>
    </div>
  )
}
