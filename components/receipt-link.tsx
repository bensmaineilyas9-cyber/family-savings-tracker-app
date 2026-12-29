import { FileTextIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ReceiptLink({
  href,
  label,
  ariaLabel,
  className,
}: {
  href: string
  label: string
  ariaLabel: string
  className?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        className,
      )}
    >
      <FileTextIcon className="size-3.5 shrink-0" aria-hidden />
      {label}
    </a>
  )
}
