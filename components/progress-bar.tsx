import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export function ProgressBar({
  value,
  tone = 'primary',
  className,
  label,
}: {
  value: number
  tone?: 'primary' | 'warning' | 'muted'
  className?: string
  label?: string
}) {
  const clamped = Math.max(0, Math.min(100, value))

  return (
    <Progress
      value={clamped}
      aria-label={label}
      className={cn(
        'w-full [&_[data-slot=progress-track]]:h-1.5 [&_[data-slot=progress-indicator]]:rounded-full',
        tone === 'warning' && '[&_[data-slot=progress-indicator]]:bg-warning',
        tone === 'muted' && '[&_[data-slot=progress-indicator]]:bg-muted-foreground/40',
        className,
      )}
    />
  )
}
