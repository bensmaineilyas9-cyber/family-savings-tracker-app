import { Fragment } from 'react'
import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight, ReceiptText } from 'lucide-react'
import { MemberAvatar } from '@/components/member-avatar'
import { MethodLabel } from '@/components/method-label'
import { ContributionStatusBadge } from '@/components/status-badge'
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
import type { ContributionRow } from '@/lib/queries'

export async function RecentContributionsCard({ rows }: { rows: ContributionRow[] }) {
  const { t, dir, formatDayMonth, formatDZD } = await getI18n()
  const Arrow = dir === 'rtl' ? ArrowUpLeft : ArrowUpRight

  return (
    <Card className="lg:col-span-5">
      <CardHeader>
        <CardTitle>{t('recentContributions')}</CardTitle>
        <CardDescription>{t('recentContributionsDesc')}</CardDescription>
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
        {rows.length === 0 ? (
          <Empty className="border border-dashed border-border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ReceiptText aria-hidden />
              </EmptyMedia>
              <EmptyTitle>{t('noContributionsYet')}</EmptyTitle>
              <EmptyDescription>{t('noContributionsYetDesc')}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col">
            {rows.map((row, index) => (
              <Fragment key={row.id}>
                {index > 0 ? <Separator className="my-3.5" /> : null}
                <div className="flex items-center gap-3">
                  <MemberAvatar
                    name={row.memberName}
                    avatarUrl={row.avatarUrl}
                    seed={row.memberId}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{row.memberName}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MethodLabel method={row.method} />
                      <span aria-hidden>·</span>
                      <span className="font-mono">{formatDayMonth(row.paidOn)}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={
                        row.status === 'rejected'
                          ? 'font-mono text-sm text-muted-foreground line-through tabular-nums'
                          : 'font-mono text-sm font-medium tabular-nums'
                      }
                    >
                      {formatDZD(row.amount)}
                    </span>
                    <ContributionStatusBadge status={row.status} />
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
