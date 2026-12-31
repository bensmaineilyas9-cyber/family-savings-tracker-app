import type { Metadata } from 'next'
import { Users } from 'lucide-react'
import { AddMemberButton } from '@/components/members/add-member-button'
import { MemberMenu } from '@/components/members/member-menu'
import { MemberAvatar } from '@/components/member-avatar'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { requireSession } from '@/lib/auth-session'
import { monthOf } from '@/lib/date'
import { getI18n } from '@/lib/i18n/server'
import { getMemberLogins, getMembersWithStats } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaMembers') }
}

export default async function MembersPage() {
  const { t, formatDZD, monthLabel } = await getI18n()
  const session = await requireSession()
  const isAdmin = session.user.role === 'admin'
  const [members, logins] = await Promise.all([
    getMembersWithStats(),
    isAdmin ? getMemberLogins() : Promise.resolve(new Map<number, { userId: string; email: string }>()),
  ])
  const activeMembers = members.filter((member) => member.isActive)
  const committedPerMonth = activeMembers.reduce((sum, member) => sum + member.expected, 0)

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader
        title={t('navMembers')}
        description={t('membersDesc', {
          active: activeMembers.length,
          total: formatDZD(committedPerMonth),
        })}
      >
        {isAdmin ? <AddMemberButton /> : null}
      </PageHeader>

      {members.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Users aria-hidden />
            </EmptyMedia>
            <EmptyTitle>{t('noMembersYet')}</EmptyTitle>
            <EmptyDescription>{t('noMembersYetDesc')}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <section aria-label={t('familyMembersAria')} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => (
            <Card
              key={member.id}
              size="sm"
              className={member.isActive ? undefined : 'bg-muted/40'}
            >
              <CardHeader className="grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="flex min-w-0 items-start gap-3">
                  <MemberAvatar
                    name={member.name}
                    avatarUrl={member.avatarUrl}
                    seed={member.id}
                  />
                  <div className="min-w-0">
                    <CardTitle className="flex flex-wrap items-center gap-2">
                      <span className="truncate">{member.name}</span>
                      {!member.isActive ? (
                        <Badge variant="outline">{t('inactive')}</Badge>
                      ) : null}
                    </CardTitle>
                    <CardDescription>
                      {t('joinedIn', { month: monthLabel(monthOf(member.joinedOn)) })}
                    </CardDescription>
                  </div>
                </div>
                {isAdmin ? (
                  <MemberMenu
                    member={{
                      id: member.id,
                      name: member.name,
                      isActive: member.isActive,
                      loginEmail: logins.get(member.id)?.email ?? null,
                    }}
                  />
                ) : null}
              </CardHeader>

              <CardContent className="flex flex-col gap-3">
                <dl className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-muted/60 px-3 py-2.5">
                    <dt className="text-xs text-muted-foreground">{t('monthlyPledge')}</dt>
                    <dd className="mt-1 font-mono text-sm font-medium tabular-nums">
                      {member.isActive ? formatDZD(member.expected) : '—'}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted/60 px-3 py-2.5">
                    <dt className="text-xs text-muted-foreground">{t('netBalance')}</dt>
                    <dd className="mt-1 font-mono text-sm font-medium tabular-nums">
                      {formatDZD(member.balance)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted/60 px-3 py-2.5">
                    <dt className="text-xs text-muted-foreground">{t('totalContributions')}</dt>
                    <dd className="mt-1 font-mono text-sm font-medium tabular-nums">
                      {formatDZD(member.total)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted/60 px-3 py-2.5">
                    <dt className="text-xs text-muted-foreground">{t('totalWithdrawn')}</dt>
                    <dd className="mt-1 font-mono text-sm font-medium tabular-nums">
                      {formatDZD(member.withdrawn)}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  )
}
