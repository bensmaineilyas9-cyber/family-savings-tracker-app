import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowUpLeft,
  ArrowUpRight,
  BadgeCheck,
  CheckCheck,
  Clock3,
  Hourglass,
  ReceiptText,
} from 'lucide-react'
import {
  PendingReviewList,
  type PendingContribution,
} from '@/components/contributions/pending-review-list'
import { RecordContributionButton } from '@/components/contributions/record-contribution-button'
import { ContributionsTable } from '@/components/contributions-table'
import { PageHeader } from '@/components/page-header'
import { StatCard } from '@/components/stat-card'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { currentMonth } from '@/lib/date'
import { getI18n } from '@/lib/i18n/server'
import {
  getActiveMembers,
  getMonthTotals,
  getPendingContributions,
  getRecentContributions,
} from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaContributions') }
}

export default async function ContributionsPage() {
  const { t, dir, count, currency, formatNumber, monthLabel } = await getI18n()
  const Arrow = dir === 'rtl' ? ArrowUpLeft : ArrowUpRight
  const month = currentMonth()
  const [pending, recent, monthTotals, activeMembers] = await Promise.all([
    getPendingContributions(),
    getRecentContributions(6),
    getMonthTotals(month),
    getActiveMembers(),
  ])

  const pendingTotal = pending.reduce((sum, item) => sum + item.amount, 0)

  const pendingItems: PendingContribution[] = pending.map((item) => ({
    id: item.id,
    memberId: item.memberId,
    memberName: item.memberName,
    relation: item.relation,
    amount: item.amount,
    paidOn: item.paidOn,
    method: item.method,
    recipient: item.recipient,
    reference: item.reference,
    receiptFilename: item.receiptFilename,
  }))

  const memberOptions = activeMembers.map((member) => ({
    id: member.id,
    name: member.name,
  }))

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader title={t('navContributions')} description={t('contributionsDesc')}>
        <RecordContributionButton members={memberOptions} />
      </PageHeader>

      <section aria-label={t('approvalOverviewAria')} className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('awaitingApproval')}
          value={formatNumber(pendingTotal)}
          unit={currency}
          icon={Clock3}
          tone={pending.length > 0 ? 'warning' : 'default'}
          caption={
            pending.length > 0
              ? t('pendingForReview', { count: count(pending.length, 'contribution') })
              : t('nothingPending')
          }
        />
        <StatCard
          label={t('approvedThisMonth')}
          value={formatNumber(monthTotals.approved)}
          unit={currency}
          icon={BadgeCheck}
          caption={t('paymentsInMonth', {
            count: count(monthTotals.approvedCount, 'payment'),
            month: monthLabel(month),
          })}
        />
        <StatCard
          label={t('pendingThisMonth')}
          value={formatNumber(monthTotals.pending)}
          unit={currency}
          icon={Hourglass}
          caption={t('paymentsInMonth', {
            count: count(monthTotals.pendingCount, 'payment'),
            month: monthLabel(month),
          })}
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{t('awaitingApproval')}</CardTitle>
          <CardDescription>{t('pendingReviewDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingItems.length === 0 ? (
            <Empty className="border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CheckCheck aria-hidden />
                </EmptyMedia>
                <EmptyTitle>{t('nothingToReview')}</EmptyTitle>
                <EmptyDescription>{t('nothingToReviewDesc')}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <PendingReviewList items={pendingItems} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('recentContributions')}</CardTitle>
          <CardDescription>{t('recentSixDesc')}</CardDescription>
          <CardAction>
            <Link
              href="/history"
              className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {t('viewHistory')}
              <Arrow className="size-3.5" aria-hidden />
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <Empty className="border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ReceiptText aria-hidden />
                </EmptyMedia>
                <EmptyTitle>{t('noContributionsYet')}</EmptyTitle>
                <EmptyDescription>{t('firstContributionHint')}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ContributionsTable rows={recent} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
