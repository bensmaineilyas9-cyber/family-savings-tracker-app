import type { Metadata } from 'next'
import { ArrowDownToLine, CalendarDays, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { StatCard } from '@/components/stat-card'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { RecordWithdrawalButton } from '@/components/withdrawals/record-withdrawal-button'
import { WithdrawalsTable } from '@/components/withdrawals/withdrawals-table'
import { requireSession } from '@/lib/auth-session'
import { currentMonth } from '@/lib/date'
import { getI18n } from '@/lib/i18n/server'
import { getFundTotals, getMembersWithStats, getWithdrawals } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaWithdrawals') }
}

export default async function WithdrawalsPage() {
  const { t, count, currency, formatNumber, monthLabel } = await getI18n()
  const session = await requireSession()
  const isAdmin = session.user.role === 'admin'
  const month = currentMonth()
  const [rows, members, fund] = await Promise.all([
    getWithdrawals(),
    getMembersWithStats(month),
    getFundTotals(),
  ])

  const monthRows = rows.filter((row) => row.withdrawnOn.startsWith(month))
  const total = rows.reduce((sum, row) => sum + row.amount, 0)
  const monthTotal = monthRows.reduce((sum, row) => sum + row.amount, 0)
  const memberOptions = members
    .filter((member) => member.balance > 0)
    .map((member) => ({
      id: member.id,
      name: member.name,
      balance: member.balance,
    }))

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader title={t('navWithdrawals')} description={t('withdrawalsDesc')}>
        {isAdmin ? <RecordWithdrawalButton members={memberOptions} /> : null}
      </PageHeader>

      <section
        aria-label={t('withdrawalsOverviewAria')}
        className="grid gap-4 sm:grid-cols-3"
      >
        <StatCard
          label={t('totalWithdrawn')}
          value={formatNumber(total)}
          unit={currency}
          icon={ArrowDownToLine}
          caption={t('withdrawalsCountTotal', {
            count: count(rows.length, 'withdrawal'),
          })}
        />
        <StatCard
          label={t('withdrawnThisMonth')}
          value={formatNumber(monthTotal)}
          unit={currency}
          icon={CalendarDays}
          caption={t('withdrawalsInMonth', {
            count: count(monthRows.length, 'withdrawal'),
            month: monthLabel(month),
          })}
        />
        <StatCard
          label={t('remainingFundBalance')}
          value={formatNumber(fund.balance)}
          unit={currency}
          icon={Wallet}
          caption={t('remainingBalanceCaption')}
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{t('withdrawalRecords')}</CardTitle>
          <CardDescription>{t('withdrawalRecordsDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <Empty className="border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ArrowDownToLine aria-hidden />
                </EmptyMedia>
                <EmptyTitle>{t('noWithdrawalsYet')}</EmptyTitle>
                <EmptyDescription>{t('noWithdrawalsYetDesc')}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <WithdrawalsTable rows={rows} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
