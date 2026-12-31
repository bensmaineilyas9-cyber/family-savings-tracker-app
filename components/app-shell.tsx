'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ArrowDownToLine,
  HandCoins,
  History,
  LayoutDashboard,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { UserMenu } from '@/components/auth/user-menu'
import { LanguageSwitch } from '@/components/language-switch'
import { useI18n } from '@/components/i18n-provider'
import type { AppSessionUser } from '@/lib/auth-session'
import type { TranslationKey } from '@/lib/i18n/dictionary'
import { cn } from '@/lib/utils'

type NavItem = {
  href: string
  labelKey: TranslationKey
  shortLabelKey: TranslationKey
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', labelKey: 'navDashboard', shortLabelKey: 'navDashboardShort', icon: LayoutDashboard },
  { href: '/members', labelKey: 'navMembers', shortLabelKey: 'navMembers', icon: Users },
  { href: '/commitments', labelKey: 'navCommitments', shortLabelKey: 'navCommitments', icon: Target },
  { href: '/contributions', labelKey: 'navContributions', shortLabelKey: 'navContributions', icon: HandCoins },
  { href: '/withdrawals', labelKey: 'navWithdrawals', shortLabelKey: 'navWithdrawalsShort', icon: ArrowDownToLine },
  { href: '/history', labelKey: 'navHistory', shortLabelKey: 'navHistory', icon: History },
]

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}

function BrandMark() {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
      <HandCoins className="size-5" aria-hidden />
    </span>
  )
}

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode
  user: AppSessionUser
}) {
  const pathname = usePathname()
  const { t } = useI18n()

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 flex-col border-e border-sidebar-border bg-sidebar lg:flex">
        <div className="px-5 pt-6 pb-5">
          <Link href="/" className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <BrandMark />
            <span className="flex flex-col leading-none">
              <span className="text-base font-semibold">{t('appName')}</span>
              <span className="mt-1.5 text-xs text-muted-foreground">{t('appTagline')}</span>
            </span>
          </Link>
        </div>

        <nav aria-label={t('mainNavAria')} className="flex flex-1 flex-col gap-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  active
                    ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <item.icon className="size-4" aria-hidden />
                {t(item.labelKey)}
              </Link>
            )
          })}
        </nav>

        <div className="m-3 flex flex-col gap-3">
          <LanguageSwitch className="self-start" />
          <UserMenu user={user} variant="sidebar" />
          <p className="rounded-lg border border-sidebar-border bg-background/60 p-3 text-xs leading-relaxed text-muted-foreground">
            {t('sidebarNote')}
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm lg:hidden">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <BrandMark />
          <span className="flex min-w-0 flex-col leading-none">
            <span className="text-[15px] font-semibold">{t('appName')}</span>
            <span className="mt-1 truncate text-[11px] text-muted-foreground">{t('appTagline')}</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSwitch />
          <UserMenu user={user} variant="compact" />
        </div>
      </header>

      <div className="lg:ps-64">
        <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-9 lg:pb-14">
          {children}
        </main>
      </div>

      <nav
        aria-label={t('mainNavAria')}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50',
                active ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <item.icon className="size-5" aria-hidden />
              {t(item.shortLabelKey)}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
