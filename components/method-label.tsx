'use client'

import { Banknote, Landmark } from 'lucide-react'
import { useI18n } from '@/components/i18n-provider'
import { cn } from '@/lib/utils'

export function MethodLabel({
  method,
  className,
}: {
  method: string
  className?: string
}) {
  const { t } = useI18n()
  const Icon = method === 'transfer' ? Landmark : Banknote

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <Icon className="size-3.5" aria-hidden />
      {method === 'transfer' ? t('methodTransfer') : t('methodCash')}
    </span>
  )
}
