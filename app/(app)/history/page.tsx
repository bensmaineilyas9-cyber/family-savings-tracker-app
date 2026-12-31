import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ListFilter } from 'lucide-react'
import { HistoryFilters } from '@/components/history/history-filters'
import { HistoryTable } from '@/components/history/history-table'
import { PageHeader } from '@/components/page-header'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { requireSession } from '@/lib/auth-session'
import { isValidMonthKey, recentMonths } from '@/lib/date'
import { getI18n } from '@/lib/i18n/server'
import { getHistoryEntries, getMembers } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaHistory') }
}

const VALID_METHODS = new Set(['cash', 'transfer'])
const VALID_STATUSES = new Set(['pending', 'approved', 'rejected'])
const VALID_TYPES = new Set(['contribution', 'withdrawal'])

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    member?: string
    month?: string
    type?: string
    method?: string
    status?: string
  }>
}) {
  await requireSession()
  const { t, count, formatDZD, monthLabel } = await getI18n()
  const params = await searchParams

  const memberId =
    params.member && /^\d+$/.test(params.member) ? Number(params.member) : undefined
  const month = isValidMonthKey(params.month) ? params.month : undefined
  const type =
    params.type && VALID_TYPES.has(params.type)
      ? (params.type as 'contribution' | 'withdrawal')
      : undefined
  const method =
    type !== 'withdrawal' && params.method && VALID_METHODS.has(params.method)
      ? params.method
      : undefined
  const status =
    type !== 'withdrawal' && params.status && VALID_STATUSES.has(params.status)
      ? params.status
      : undefined
  const hasFilters = Boolean(memberId || month || type || method || status)

  const [rows, members] = await Promise.all([
    getHistoryEntries({ memberId, month, type, method, status }),
    getMembers(),
  ])

  const contributionRows = rows.filter((row) => row.kind === 'contribution')
  const withdrawalRows = rows.filter((row) => row.kind === 'withdrawal')

  const approvedTotal = contributionRows
    .filter((row) => row.status === 'approved')
    .reduce((sum, row) => sum + row.amount, 0)
  const pendingTotal = contributionRows
    .filter((row) => row.status === 'pending')
    .reduce((sum, row) => sum + row.amount, 0)
  const withdrawnTotal = withdrawalRows.reduce((sum, row) => sum + row.amount, 0)

  const memberOptions = [
    { value: 'all', label: t('allMembers') },
    ...members.map((member) => ({ value: String(member.id), label: member.name })),
  ]
  const monthOptions = [
    { value: 'all', label: t('allMonths') },
    ...recentMonths(12).map((key) => ({ value: key, label: monthLabel(key) })),
  ]

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader title={t('navHistory')} description={t('historyDesc')} />

      <Suspense fallback={<div className="h-20" />}>
        <HistoryFilters members={memberOptions} months={monthOptions} />
      </Suspense>

      <Card>
        <CardHeader>
          <CardTitle>{t('historyRecords')}</CardTitle>
          <CardDescription>
            {t('historySummary', {
              entries: count(rows.length, 'ledgerEntry'),
              scope: hasFilters ? t('filteredByCurrent') : t('inTotal'),
              approved: formatDZD(approvedTotal),
              pending: formatDZD(pendingTotal),
              withdrawn: formatDZD(withdrawnTotal),
            })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <Empty className="border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ListFilter aria-hidden />
                </EmptyMedia>
                <EmptyTitle>{t('noMatchingContributions')}</EmptyTitle>
                <EmptyDescription>
                  {hasFilters ? t('noFilterMatchDesc') : t('historyEmptyDesc')}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <HistoryTable rows={rows} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
