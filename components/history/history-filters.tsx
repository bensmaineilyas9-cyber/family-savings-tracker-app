'use client'

import { useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { RotateCcwIcon } from 'lucide-react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

type Option = { value: string; label: string }

export function HistoryFilters({
  members,
  months,
}: {
  members: Option[]
  months: Option[]
}) {
  const { t } = useI18n()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  const member = searchParams.get('member') ?? 'all'
  const month = searchParams.get('month') ?? 'all'
  const type = searchParams.get('type') ?? 'all'
  const method = searchParams.get('method') ?? 'all'
  const status = searchParams.get('status') ?? 'all'
  const isWithdrawal = type === 'withdrawal'

  const filters = [
    { key: 'member', label: t('filterMember'), value: member, options: members },
    { key: 'month', label: t('filterMonth'), value: month, options: months },
    {
      key: 'type',
      label: t('filterType'),
      value: type,
      options: [
        { value: 'all', label: t('allTypes') },
        { value: 'contribution', label: t('typeContribution') },
        { value: 'withdrawal', label: t('typeWithdrawal') },
      ],
    },
    ...(isWithdrawal
      ? []
      : [
          {
            key: 'method',
            label: t('filterMethod'),
            value: method,
            options: [
              { value: 'all', label: t('allMethods') },
              { value: 'cash', label: t('methodCash') },
              { value: 'transfer', label: t('methodTransfer') },
            ],
          },
          {
            key: 'status',
            label: t('filterStatus'),
            value: status,
            options: [
              { value: 'all', label: t('allStatuses') },
              { value: 'approved', label: t('statusApproved') },
              { value: 'pending', label: t('statusPending') },
              { value: 'rejected', label: t('statusRejected') },
            ],
          },
        ]),
  ]

  const hasFilters = [member, month, type, ...(isWithdrawal ? [] : [method, status])].some(
    (value) => value !== 'all',
  )

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === 'all') params.delete(key)
    else params.set(key, value)

    if (key === 'type' && value === 'withdrawal') {
      params.delete('method')
      params.delete('status')
    }

    const query = params.toString()
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    })
  }

  function clearFilters() {
    startTransition(() => {
      router.replace(pathname, { scroll: false })
    })
  }

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3">
        <div
          className={cn(
            'grid gap-3 sm:grid-cols-2',
            isWithdrawal ? 'lg:grid-cols-3' : 'lg:grid-cols-5',
            pending && 'opacity-60 transition-opacity',
          )}
        >
          {filters.map((filter) => (
            <div key={filter.key} className="flex flex-col gap-1.5">
              <span
                id={`history-filter-${filter.key}`}
                className="text-xs font-medium text-muted-foreground"
              >
                {filter.label}
              </span>
              <Select
                items={Object.fromEntries(
                  filter.options.map((option) => [option.value, option.label]),
                )}
                value={filter.value}
                onValueChange={(value) => updateFilter(filter.key, value ? String(value) : 'all')}
              >
                <SelectTrigger
                  aria-labelledby={`history-filter-${filter.key}`}
                  className="w-full"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {filter.options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        {hasFilters ? (
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={clearFilters} disabled={pending}>
              <RotateCcwIcon data-icon="inline-start" aria-hidden />
              {t('clearFilters')}
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
