import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight, PieChart } from 'lucide-react'
import { MemberAvatar } from '@/components/member-avatar'
import { ProgressBar } from '@/components/progress-bar'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { LOCALE_META } from '@/lib/i18n/config'
import { getI18n } from '@/lib/i18n/server'
import type { MemberWithStats } from '@/lib/queries'

export async function MemberSharesCard({
  members,
  total,
}: {
  members: MemberWithStats[]
  total: number
}) {
  const { t, locale, dir, formatDZD } = await getI18n()
  const Arrow = dir === 'rtl' ? ArrowUpLeft : ArrowUpRight
  const percentFormatter = new Intl.NumberFormat(LOCALE_META[locale].numberLocale, {
    maximumFractionDigits: 1,
  })

  const totalBalance = Math.max(total, 0)
  const rows = [...members].sort(
    (a, b) => b.balance - a.balance || a.id - b.id,
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('memberShares')}</CardTitle>
        <CardDescription>
          {t('memberSharesDesc', { total: formatDZD(totalBalance) })}
        </CardDescription>
        <CardAction>
          <Link
            href="/members"
            className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t('viewMembers')}
            <Arrow className="size-3.5" aria-hidden />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {totalBalance <= 0 || rows.length === 0 ? (
          <Empty className="border border-dashed border-border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PieChart aria-hidden />
              </EmptyMedia>
              <EmptyTitle>{t('noBalanceToShare')}</EmptyTitle>
              <EmptyDescription>{t('noBalanceToShareDesc')}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => {
              const share = totalBalance > 0 ? (row.balance / totalBalance) * 100 : 0
              const shareLabel = percentFormatter.format(share)
              return (
                <div key={row.id} className="flex min-w-0 flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <MemberAvatar
                      name={row.name}
                      avatarUrl={row.avatarUrl}
                      seed={row.id}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-medium">{row.name}</p>
                        {!row.isActive ? (
                          <Badge
                            variant="outline"
                            className="shrink-0 px-1.5 py-0 text-[10px]"
                          >
                            {t('inactive')}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                    <div className="shrink-0 text-end">
                      <p className="font-mono text-sm font-medium tabular-nums">
                        {shareLabel}%
                      </p>
                      <p className="font-mono text-xs text-muted-foreground tabular-nums">
                        {formatDZD(row.balance)}
                      </p>
                    </div>
                  </div>
                  <ProgressBar
                    value={share}
                    tone={row.balance > 0 ? 'primary' : 'muted'}
                    label={t('memberShareAria', {
                      name: row.name,
                      percent: shareLabel,
                    })}
                  />
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
