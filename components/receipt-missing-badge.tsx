'use client'

import { TriangleAlertIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function ReceiptMissingBadge({ label }: { label: string }) {
  return (
    <Badge variant="outline" className="border-warning/30 bg-warning/10 text-warning">
      <TriangleAlertIcon aria-hidden />
      {label}
    </Badge>
  )
}
