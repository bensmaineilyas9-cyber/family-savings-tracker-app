import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { auth } from './auth'
import { db } from './db'
import { members } from './db/schema'

export type UserRole = 'admin' | 'member'

export type AppSessionUser = {
  id: string
  name: string
  email: string
  role: UserRole
  memberId: number | null
  avatarUrl: string | null
}

export type AppSession = {
  user: AppSessionUser
  sessionId: string
}

type SessionUserShape = {
  id: string
  name: string
  email: string
  role?: string | null
  memberId?: number | string | null
}

export const getAppSession = cache(async (): Promise<AppSession | null> => {
  let requestHeaders: Headers
  try {
    requestHeaders = await headers()
  } catch {
    return null
  }

  let result: Awaited<ReturnType<typeof auth.api.getSession>>
  try {
    result = await auth.api.getSession({ headers: requestHeaders })
  } catch {
    return null
  }

  if (!result) return null

  const rawUser = result.user as SessionUserShape
  const role: UserRole = rawUser.role === 'admin' ? 'admin' : 'member'
  const rawMemberId =
    typeof rawUser.memberId === 'number'
      ? rawUser.memberId
      : typeof rawUser.memberId === 'string' && /^\d+$/.test(rawUser.memberId)
        ? Number(rawUser.memberId)
        : null

  let memberId: number | null = null
  let avatarUrl: string | null = null
  if (rawMemberId) {
    const [member] = await db
      .select({
        id: members.id,
        isActive: members.isActive,
        avatarUrl: members.avatarUrl,
      })
      .from(members)
      .where(eq(members.id, rawMemberId))
      .limit(1)

    if (role === 'member') {
      if (!member || !member.isActive) return null
    }

    if (member) {
      memberId = member.id
      avatarUrl = member.avatarUrl
    }
  } else if (role === 'member') {
    return null
  }

  return {
    sessionId: result.session.id,
    user: {
      id: rawUser.id,
      name: rawUser.name,
      email: rawUser.email,
      role,
      memberId,
      avatarUrl,
    },
  }
})

export async function requireSession(): Promise<AppSession> {
  const session = await getAppSession()
  if (!session) redirect('/login')
  return session
}

export async function requireAdmin(): Promise<AppSession> {
  const session = await requireSession()
  if (session.user.role !== 'admin') redirect('/')
  return session
}
