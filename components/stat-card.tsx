import type { LucideIcon } from 'lucide-react'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  caption,
  tone = 'default',
  children,
}: {
  label: string
  value: string
  unit?: string
  icon: LucideIcon
  caption: string
  tone?: 'default' | 'warning'
  children?: React.ReactNode
}) {
  return (
    <Card size="sm" className="justify-between">
      <CardHeader>
        <CardDescription className="text-sm">{label}</CardDescription>
        <CardAction>
          <span
            className={cn(
              'flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground',
              tone === 'warning' && 'bg-warning/10 text-warning',
            )}
          >
            <Icon className="size-4" aria-hidden />
          </span>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <p className="flex items-baseline gap-1.5 font-mono text-2xl font-medium tracking-tight tabular-nums">
          {value}
          {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
        </p>
        {children}
        <p className="text-xs leading-relaxed text-muted-foreground">{caption}</p>
      </CardContent>
    </Card>
  )
}
