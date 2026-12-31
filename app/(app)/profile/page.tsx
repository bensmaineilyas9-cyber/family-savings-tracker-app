import type { Metadata } from 'next'
import { AvatarForm } from '@/components/profile/avatar-form'
import { PasswordForm } from '@/components/profile/password-form'
import { MemberAvatar } from '@/components/member-avatar'
import { PageHeader } from '@/components/page-header'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { requireSession } from '@/lib/auth-session'
import { getI18n } from '@/lib/i18n/server'
import { getMemberProfile } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t('metaProfile') }
}

export default async function ProfilePage() {
  const { t, formatDate } = await getI18n()
  const session = await requireSession()
  const member = session.user.memberId
    ? await getMemberProfile(session.user.memberId)
    : null
  const roleLabel =
    session.user.role === 'admin' ? t('roleAdmin') : t('roleMember')

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader title={t('profileTitle')} description={t('profileDesc')} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <Card>
          <CardHeader>
            <div className="flex min-w-0 items-center gap-4">
              <MemberAvatar
                name={session.user.name}
                avatarUrl={session.user.avatarUrl}
                seed={session.user.memberId ?? 0}
                size="lg"
              />
              <div className="min-w-0">
                <CardTitle className="truncate">{session.user.name}</CardTitle>
                <CardDescription className="truncate" dir="ltr">
                  {session.user.email}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {member ? (
              <>
                <dl className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-muted/60 px-3 py-2.5">
                    <dt className="text-xs text-muted-foreground">
                      {t('profileRoleLabel')}
                    </dt>
                    <dd className="mt-1 text-sm font-medium">{roleLabel}</dd>
                  </div>
                  <div className="rounded-lg bg-muted/60 px-3 py-2.5">
                    <dt className="text-xs text-muted-foreground">
                      {t('profileJoinedLabel')}
                    </dt>
                    <dd className="mt-1 text-sm font-medium">
                      {formatDate(member.joinedOn)}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-3 border-t border-border pt-4">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-medium">
                      {t('avatarSectionTitle')}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t('avatarSectionDesc')}
                    </p>
                  </div>
                  <AvatarForm />
                </div>
              </>
            ) : (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t('profileNoMemberDesc')}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('passwordSectionTitle')}</CardTitle>
            <CardDescription>{t('passwordSectionDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordForm />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
