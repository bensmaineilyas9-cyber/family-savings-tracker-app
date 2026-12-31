import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

const TINTS = [
  'bg-primary/10 text-primary',
  'bg-chart-2/20 text-warning',
  'bg-chart-3/25 text-primary',
  'bg-chart-4/15 text-chart-4',
  'bg-accent text-accent-foreground',
]

export function MemberAvatar({
  name,
  avatarUrl,
  seed = 0,
  size = 'md',
}: {
  name: string
  avatarUrl?: string | null
  seed?: number
  size?: 'sm' | 'md' | 'lg'
}) {
  return (
    <Avatar
      className={cn(
        size === 'sm' && 'size-8',
        size === 'md' && 'size-10',
        size === 'lg' && 'size-12',
      )}
    >
      {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
      <AvatarFallback
        className={cn(
          'text-xs font-medium',
          size === 'lg' && 'text-sm',
          TINTS[Math.abs(seed) % TINTS.length],
        )}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
