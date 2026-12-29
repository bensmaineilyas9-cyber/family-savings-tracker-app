import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ListFilter } from 'lucide-react'
import { ContributionsTable } from '@/components/contributions-table'
import { HistoryFilters } from '@/components/history/history-filters'
import { PageHeader } from '@/components/page-header'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { isValidMonthKey, recentMonths } from '@/lib/date'
import { getI18n } from '@/lib/i18n/server'
import { getContributions, getMembers } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaHistory') }
}

const VALID_METHODS = new Set(['cash', 'transfer'])
const VALID_STATUSES = new Set(['pending', 'approved', 'rejected'])

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    member?: string
    month?: string
    method?: string
    status?: string
  }>
}) {
  const { t, count, formatDZD, monthLabel } = await getI18n()
  const params = await searchParams

  const memberId =
    params.member && /^\d+$/.test(params.member) ? Number(params.member) : undefined
  const month = isValidMonthKey(params.month) ? params.month : undefined
  const method = params.method && VALID_METHODS.has(params.method) ? params.method : undefined
  const status = params.status && VALID_STATUSES.has(params.status) ? params.status : undefined
  const hasFilters = Boolean(memberId || month || method || status)

  const [rows, members] = await Promise.all([
    getContributions({ memberId, month, method, status }),
    getMembers(),
  ])

  const approvedTotal = rows
    .filter((row) => row.status === 'approved')
    .reduce((sum, row) => sum + row.amount, 0)
  const pendingTotal = rows
    .filter((row) => row.status === 'pending')
    .reduce((sum, row) => sum + row.amount, 0)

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
          <CardTitle>{t('contributionRecords')}</CardTitle>
          <CardDescription>
            {t('historySummary', {
              contributions: count(rows.length, 'contribution'),
              scope: hasFilters ? t('filteredByCurrent') : t('inTotal'),
              approved: formatDZD(approvedTotal),
              pending: formatDZD(pendingTotal),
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
            <ContributionsTable rows={rows} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
