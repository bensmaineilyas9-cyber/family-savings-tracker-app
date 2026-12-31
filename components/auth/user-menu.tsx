'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  ChevronDownIcon,
  Loader2Icon,
  LogOutIcon,
  UserRoundIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/components/i18n-provider'
import { MemberAvatar } from '@/components/member-avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { authClient } from '@/lib/auth-client'
import type { AppSessionUser } from '@/lib/auth-session'
import { cn } from '@/lib/utils'

function seedFromId(id: string) {
  let sum = 0
  for (let index = 0; index < id.length; index += 1) {
    sum = (sum + id.charCodeAt(index) * (index + 1)) % 9973
  }
  return sum
}

export function UserMenu({
  user,
  variant = 'sidebar',
}: {
  user: AppSessionUser
  variant?: 'sidebar' | 'compact'
}) {
  const router = useRouter()
  const { t } = useI18n()
  const [pending, startTransition] = useTransition()
  const roleLabel = user.role === 'admin' ? t('roleAdmin') : t('roleMember')
  const seed = seedFromId(user.id)

  function handleSignOut() {
    startTransition(async () => {
      try {
        const result = await authClient.signOut()
        if (result.error) {
          toast.error(t('authSignOutFailed'))
          return
        }
        router.replace('/login')
        router.refresh()
      } catch {
        toast.error(t('authSignOutFailed'))
      }
    })
  }

  const trigger =
    variant === 'compact' ? (
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label={t('accountMenuAria', { name: user.name })}
          />
        }
      >
        <MemberAvatar name={user.name} avatarUrl={user.avatarUrl} seed={seed} size="sm" />
      </DropdownMenuTrigger>
    ) : (
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-auto w-full justify-start gap-2.5 px-2 py-2 text-start"
            aria-label={t('accountMenuAria', { name: user.name })}
          />
        }
      >
        <MemberAvatar name={user.name} avatarUrl={user.avatarUrl} seed={seed} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{user.name}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {roleLabel}
          </span>
        </span>
        <ChevronDownIcon
          className={cn('size-3.5 shrink-0 text-muted-foreground')}
          aria-hidden
        />
      </DropdownMenuTrigger>
    )

  return (
    <DropdownMenu>
      {trigger}
      <DropdownMenuContent align="end" className="w-auto min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col items-start gap-0.5 px-1.5 py-1.5">
            <span className="max-w-full truncate text-sm font-medium text-foreground">
              {user.name}
            </span>
            <span className="max-w-full truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-primary">
              {roleLabel}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push('/profile')}>
            <UserRoundIcon aria-hidden />
            {t('myProfile')}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleSignOut} disabled={pending}>
            {pending ? (
              <Loader2Icon className="animate-spin" aria-hidden />
            ) : (
              <LogOutIcon aria-hidden />
            )}
            {t('signOut')}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
