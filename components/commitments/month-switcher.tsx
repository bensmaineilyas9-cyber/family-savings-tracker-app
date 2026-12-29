import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { addMonths } from '@/lib/date'
import { getI18n } from '@/lib/i18n/server'
import { cn } from '@/lib/utils'

export async function MonthSwitcher({
  month,
  currentMonth,
}: {
  month: string
  currentMonth: string
}) {
  const { t, dir, monthLabel } = await getI18n()
  const PreviousIcon = dir === 'rtl' ? ChevronRightIcon : ChevronLeftIcon
  const NextIcon = dir === 'rtl' ? ChevronLeftIcon : ChevronRightIcon

  const previous = addMonths(month, -1)
  const next = addMonths(month, 1)
  const canGoNext = next <= currentMonth
  const isCurrent = month === currentMonth
  const navButton = cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'size-9')

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/commitments?month=${previous}`}
        aria-label={t('viewMonthAria', { month: monthLabel(previous) })}
        className={navButton}
      >
        <PreviousIcon aria-hidden />
      </Link>

      <p className="min-w-36 text-center font-mono text-sm font-medium tabular-nums">
        {monthLabel(month)}
      </p>

      {canGoNext ? (
        <Link
          href={`/commitments?month=${next}`}
          aria-label={t('viewMonthAria', { month: monthLabel(next) })}
          className={navButton}
        >
          <NextIcon aria-hidden />
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(navButton, 'pointer-events-none opacity-40')}>
          <NextIcon aria-hidden />
        </span>
      )}

      {!isCurrent ? (
        <Link
          href="/commitments"
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'ms-1')}
        >
          {t('backToThisMonth')}
        </Link>
      ) : null}
    </div>
  )
}
