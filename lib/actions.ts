'use server'

import { randomUUID } from 'node:crypto'
import { and, eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { auth } from './auth'
import { getAppSession } from './auth-session'
import { memberAvatarUrl } from './avatars'
import { db } from './db'
import {
  commitments,
  contributions,
  members,
  session as authSessions,
  user as authUsers,
  withdrawals,
} from './db/schema'
import { currentMonth, isValidDateKey, isValidMonthKey, todayKey } from './date'
import { getDefaultMemberPassword } from './default-password'
import { getI18n } from './i18n/server'
import { deleteReceipt, putReceipt, readPdfUpload } from './receipts'

export type ActionResult = { ok: true; message: string } | { ok: false; error: string }

const MAX_AMOUNT = 50_000_000

function invalid(error: string): ActionResult {
  return { ok: false, error }
}

function success(message: string): ActionResult {
  revalidatePath('/', 'layout')
  return { ok: true, message }
}

function cleanText(value: unknown) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}

function parseWholeNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isInteger(value) ? value : null
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim())
  return null
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function normalizeEmail(value: unknown) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

function isValidEmail(email: string) {
  return email.length <= 254 && EMAIL_PATTERN.test(email)
}

function parsePassword(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function isValidPassword(password: string) {
  return password.length >= 8 && password.length <= 128
}

function authErrorCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null
  const maybe = error as { body?: { code?: unknown }; code?: unknown }
  if (typeof maybe.body?.code === 'string') return maybe.body.code
  if (typeof maybe.code === 'string') return maybe.code
  return null
}

async function adminGuard(t: Awaited<ReturnType<typeof getI18n>>['t']) {
  const session = await getAppSession()
  if (!session) return { ok: false as const, error: t('errAuthRequired') }
  if (session.user.role !== 'admin') {
    return { ok: false as const, error: t('errAdminOnly') }
  }
  return { ok: true as const, user: session.user }
}

async function revokeUserSessions(userId: string) {
  await db.delete(authSessions).where(eq(authSessions.userId, userId))
}

type LoginErrorKey =
  | 'errEmail'
  | 'errEmailInUse'
  | 'errPassword'
  | 'errAccountCreate'

async function createMemberLogin(input: {
  email: string
  password: string
  name: string
  memberId: number
  active: boolean
  avatarUrl?: string | null
}): Promise<{ ok: true } | { ok: false; errorKey: LoginErrorKey }> {
  const [existing] = await db
    .select({ id: authUsers.id })
    .from(authUsers)
    .where(eq(authUsers.email, input.email))
    .limit(1)

  if (existing) return { ok: false, errorKey: 'errEmailInUse' }

  try {
    await auth.api.createUser({
      body: {
        email: input.email,
        password: input.password,
        name: input.name,
        data: {
          memberId: input.memberId,
          emailVerified: true,
          ...(input.avatarUrl ? { image: input.avatarUrl } : {}),
          ...(input.active
            ? {}
            : { banned: true, banReason: 'member_inactive' }),
        },
      },
    })
    return { ok: true }
  } catch (error) {
    const code = authErrorCode(error)
    console.error('Member login creation failed', code ?? 'unknown')
    if (code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') {
      return { ok: false, errorKey: 'errEmailInUse' }
    }
    if (code === 'PASSWORD_TOO_SHORT' || code === 'PASSWORD_TOO_LONG') {
      return { ok: false, errorKey: 'errPassword' }
    }
    if (code === 'INVALID_EMAIL') {
      return { ok: false, errorKey: 'errEmail' }
    }
    return { ok: false, errorKey: 'errAccountCreate' }
  }
}

export async function createMember(input: {
  name: unknown
  email?: unknown
  monthlyAmount?: unknown
}): Promise<ActionResult> {
  const { t } = await getI18n()
  const guard = await adminGuard(t)
  if (!guard.ok) return invalid(guard.error)

  const name = cleanText(input?.name)
  const email = normalizeEmail(input?.email)
  const password = getDefaultMemberPassword()

  if (name.length < 2 || name.length > 60) return invalid(t('errName'))
  if (!isValidEmail(email)) return invalid(t('errEmail'))
  if (!password) return invalid(t('errDefaultPasswordMissing'))

  let monthlyAmount: number | null = null
  const rawAmount = input?.monthlyAmount
  if (rawAmount !== undefined && rawAmount !== null && rawAmount !== '') {
    monthlyAmount = parseWholeNumber(rawAmount)
    if (monthlyAmount === null || monthlyAmount < 0 || monthlyAmount > MAX_AMOUNT) {
      return invalid(t('errMonthly'))
    }
  }

  const [existingLogin] = await db
    .select({ id: authUsers.id })
    .from(authUsers)
    .where(eq(authUsers.email, email))
    .limit(1)
  if (existingLogin) return invalid(t('errEmailInUse'))

  const avatarUrl = memberAvatarUrl(`${name}-${randomUUID()}`)
  const [created] = await db
    .insert(members)
    .values({ name, avatarUrl, joinedOn: todayKey() })
    .returning({ id: members.id })

  const login = await createMemberLogin({
    email,
    password,
    name,
    memberId: created.id,
    active: true,
    avatarUrl,
  })

  if (!login.ok) {
    await db.delete(members).where(eq(members.id, created.id))
    return invalid(t(login.errorKey))
  }

  if (monthlyAmount && monthlyAmount > 0) {
    await db
      .insert(commitments)
      .values({ memberId: created.id, month: `${currentMonth()}-01`, amount: monthlyAmount })
      .onConflictDoNothing()
  }

  return success(t('okMemberAdded', { name }))
}

export async function updateMember(input: {
  id: unknown
  name: unknown
  email?: unknown
}): Promise<ActionResult> {
  const { t } = await getI18n()
  const guard = await adminGuard(t)
  if (!guard.ok) return invalid(guard.error)

  const id = parseWholeNumber(input?.id)
  const name = cleanText(input?.name)
  const email = normalizeEmail(input?.email)

  if (!id) return invalid(t('errMemberNotFound'))
  if (name.length < 2 || name.length > 60) return invalid(t('errName'))

  const [member] = await db
    .select({ id: members.id, isActive: members.isActive, avatarUrl: members.avatarUrl })
    .from(members)
    .where(eq(members.id, id))
    .limit(1)
  if (!member) return invalid(t('errMemberNotFound'))

  const [linkedUser] = await db
    .select({ id: authUsers.id, email: authUsers.email })
    .from(authUsers)
    .where(eq(authUsers.memberId, id))
    .limit(1)

  const hasEmail = email.length > 0

  if (!linkedUser) {
    if (hasEmail) {
      if (!isValidEmail(email)) return invalid(t('errEmail'))
      const password = getDefaultMemberPassword()
      if (!password) return invalid(t('errDefaultPasswordMissing'))

      const login = await createMemberLogin({
        email,
        password,
        name,
        memberId: id,
        active: member.isActive,
        avatarUrl: member.avatarUrl,
      })
      if (!login.ok) return invalid(t(login.errorKey))
    }
  } else {
    if (hasEmail) {
      if (!isValidEmail(email)) return invalid(t('errEmail'))
      if (email !== linkedUser.email) {
        const [existingLogin] = await db
          .select({ id: authUsers.id })
          .from(authUsers)
          .where(eq(authUsers.email, email))
          .limit(1)
        if (existingLogin && existingLogin.id !== linkedUser.id) {
          return invalid(t('errEmailInUse'))
        }
      }
    }

    await db
      .update(authUsers)
      .set({
        name,
        ...(hasEmail && email !== linkedUser.email
          ? { email, emailVerified: true }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(authUsers.id, linkedUser.id))
  }

  const [updated] = await db
    .update(members)
    .set({ name })
    .where(eq(members.id, id))
    .returning({ id: members.id })

  if (!updated) return invalid(t('errMemberNotFound'))
  return success(t('okMemberUpdated', { name }))
}

export async function updateProfilePassword(input: {
  currentPassword: unknown
  newPassword: unknown
  confirmPassword: unknown
}): Promise<ActionResult> {
  const { t } = await getI18n()
  const session = await getAppSession()
  if (!session) return invalid(t('errAuthRequired'))

  const currentPassword = parsePassword(input?.currentPassword)
  const newPassword = parsePassword(input?.newPassword)
  const confirmPassword = parsePassword(input?.confirmPassword)

  if (!currentPassword) return invalid(t('errCurrentPasswordRequired'))
  if (currentPassword.length > 128) {
    return invalid(t('errCurrentPasswordIncorrect'))
  }
  if (!isValidPassword(newPassword)) return invalid(t('errPassword'))
  if (newPassword !== confirmPassword) {
    return invalid(t('errPasswordMismatch'))
  }
  if (newPassword === currentPassword) {
    return invalid(t('errPasswordSame'))
  }

  try {
    await auth.api.changePassword({
      headers: await headers(),
      body: {
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      },
    })
  } catch (error) {
    const code = authErrorCode(error)
    if (code === 'INVALID_PASSWORD') {
      return invalid(t('errCurrentPasswordIncorrect'))
    }
    if (code === 'PASSWORD_TOO_SHORT' || code === 'PASSWORD_TOO_LONG') {
      return invalid(t('errPassword'))
    }
    if (code === 'CREDENTIAL_ACCOUNT_NOT_FOUND') {
      return invalid(t('errPasswordUpdate'))
    }
    if (code?.startsWith('SESSION')) {
      return invalid(t('errAuthRequired'))
    }
    console.error('Password update failed', code ?? 'unknown')
    return invalid(t('errPasswordUpdate'))
  }

  return success(t('okPasswordUpdated'))
}

export async function regenerateAvatar(): Promise<ActionResult> {
  const { t } = await getI18n()
  const session = await getAppSession()
  if (!session) return invalid(t('errAuthRequired'))
  if (!session.user.memberId) return invalid(t('errMemberAccountUnlinked'))

  const [member] = await db
    .select({ id: members.id, avatarUrl: members.avatarUrl })
    .from(members)
    .where(eq(members.id, session.user.memberId))
    .limit(1)
  if (!member) return invalid(t('errMemberNotFound'))

  let avatarUrl = memberAvatarUrl(randomUUID())
  while (avatarUrl === member.avatarUrl) {
    avatarUrl = memberAvatarUrl(randomUUID())
  }

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(members)
        .set({ avatarUrl })
        .where(eq(members.id, member.id))
      await tx
        .update(authUsers)
        .set({ image: avatarUrl, updatedAt: new Date() })
        .where(eq(authUsers.id, session.user.id))
    })
  } catch (error) {
    console.error('Avatar update failed', error instanceof Error ? error.message : 'unknown')
    return invalid(t('errAvatarUpdate'))
  }

  return success(t('okAvatarUpdated'))
}

export async function setMemberActive(input: {
  id: unknown
  isActive: unknown
}): Promise<ActionResult> {
  const { t } = await getI18n()
  const guard = await adminGuard(t)
  if (!guard.ok) return invalid(guard.error)

  const id = parseWholeNumber(input?.id)
  if (!id) return invalid(t('errMemberNotFound'))

  const [member] = await db
    .select({ id: members.id, userId: authUsers.id, userRole: authUsers.role })
    .from(members)
    .leftJoin(authUsers, eq(authUsers.memberId, members.id))
    .where(eq(members.id, id))
    .limit(1)

  if (!member) return invalid(t('errMemberNotFound'))

  const isActive = input?.isActive === true
  const [updated] = await db
    .update(members)
    .set({ isActive })
    .where(eq(members.id, id))
    .returning({ name: members.name })

  if (!updated) return invalid(t('errMemberNotFound'))

  if (member.userId && member.userRole !== 'admin') {
    if (isActive) {
      await db
        .update(authUsers)
        .set({
          banned: false,
          banReason: null,
          banExpires: null,
          updatedAt: new Date(),
        })
        .where(eq(authUsers.id, member.userId))
    } else {
      await db
        .update(authUsers)
        .set({
          banned: true,
          banReason: 'member_inactive',
          banExpires: null,
          updatedAt: new Date(),
        })
        .where(eq(authUsers.id, member.userId))
      await revokeUserSessions(member.userId)
    }
  }

  return success(
    isActive
      ? t('okMemberReactivated', { name: updated.name })
      : t('okMemberDeactivated', { name: updated.name }),
  )
}

export async function saveCommitment(input: {
  memberId: unknown
  month: unknown
  amount: unknown
}): Promise<ActionResult> {
  const { t, formatDZD } = await getI18n()
  const guard = await adminGuard(t)
  if (!guard.ok) return invalid(guard.error)

  const memberId = parseWholeNumber(input?.memberId)
  const month = isValidMonthKey(input?.month) ? input.month : null
  const amount = parseWholeNumber(input?.amount)

  if (!memberId || !month) return invalid(t('errInvalidCommitment'))
  if (amount === null || amount < 0 || amount > MAX_AMOUNT) {
    return invalid(t('errAmountInvalid'))
  }

  const [member] = await db
    .select({ id: members.id, name: members.name, isActive: members.isActive })
    .from(members)
    .where(eq(members.id, memberId))

  if (!member) return invalid(t('errMemberNotFound'))
  if (!member.isActive) return invalid(t('errInactivePledge', { name: member.name }))

  await db
    .insert(commitments)
    .values({ memberId, month: `${month}-01`, amount })
    .onConflictDoUpdate({
      target: [commitments.memberId, commitments.month],
      set: { amount, updatedAt: new Date() },
    })

  return success(
    t('okCommitmentSet', { name: member.name, amount: formatDZD(amount) }),
  )
}

export async function recordContribution(input: {
  memberId: unknown
  amount: unknown
  paidOn: unknown
  method: unknown
  receipt?: unknown
}): Promise<ActionResult> {
  const { t, formatDZD } = await getI18n()
  const session = await getAppSession()
  if (!session) return invalid(t('errAuthRequired'))

  let memberId: number | null
  if (session.user.role === 'member') {
    if (!session.user.memberId) return invalid(t('errMemberAccountUnlinked'))
    memberId = session.user.memberId
  } else if (session.user.role === 'admin') {
    memberId = parseWholeNumber(input?.memberId)
  } else {
    return invalid(t('errAdminOnly'))
  }

  const amount = parseWholeNumber(input?.amount)
  const paidOn = isValidDateKey(input?.paidOn) ? input.paidOn : null
  const method =
    input?.method === 'cash' || input?.method === 'transfer' ? input.method : null

  if (!memberId) return invalid(t('chooseMemberError'))
  if (amount === null || amount < 1 || amount > MAX_AMOUNT) {
    return invalid(t('errAmountPositive'))
  }
  if (!paidOn) return invalid(t('errPaidOn'))
  if (paidOn > todayKey()) return invalid(t('errFutureDate'))
  if (!method) return invalid(t('errMethod'))

  const upload = await readPdfUpload(input?.receipt)
  if (!upload.ok) {
    if (upload.reason === 'size') return invalid(t('receiptTooLarge'))
    if (upload.reason !== 'missing') return invalid(t('errReceiptInvalid'))
  }

  const [member] = await db
    .select({ id: members.id, name: members.name, isActive: members.isActive })
    .from(members)
    .where(eq(members.id, memberId))

  if (!member) return invalid(t('errMemberNotFound'))
  if (!member.isActive)
    return invalid(t('errInactiveContribution', { name: member.name }))

  let receiptKey: string | null = null
  let receiptFilename: string | null = null
  if (upload.ok) {
    try {
      receiptKey = await putReceipt(upload.bytes, memberId)
      receiptFilename = upload.filename
    } catch (error) {
      console.error('Receipt upload failed', error)
      return invalid(t('errReceiptUpload'))
    }
  }

  try {
    await db.insert(contributions).values({
      memberId,
      amount,
      paidOn,
      method,
      receiptKey,
      receiptFilename,
      status: 'pending',
    })
  } catch (error) {
    if (receiptKey) await deleteReceipt(receiptKey).catch(() => {})
    throw error
  }

  return success(t('okContributionRecorded', { amount: formatDZD(amount) }))
}

export async function recordWithdrawal(input: {
  memberId: unknown
  amount: unknown
  withdrawnOn: unknown
  note?: unknown
}): Promise<ActionResult> {
  const { t, formatDZD } = await getI18n()
  const guard = await adminGuard(t)
  if (!guard.ok) return invalid(guard.error)

  const memberId = parseWholeNumber(input?.memberId)
  const amount = parseWholeNumber(input?.amount)
  const withdrawnOn = isValidDateKey(input?.withdrawnOn) ? input.withdrawnOn : null
  const note = cleanText(input?.note)

  if (!memberId) return invalid(t('chooseWithdrawalMemberError'))
  if (amount === null || amount < 1 || amount > MAX_AMOUNT) {
    return invalid(t('errAmountPositive'))
  }
  if (!withdrawnOn) return invalid(t('errWithdrawnOn'))
  if (withdrawnOn > todayKey()) return invalid(t('errWithdrawnFuture'))
  if (note.length > 240) return invalid(t('errNoteTooLong'))

  const result = await db.transaction(async (tx) => {
    const [member] = await tx
      .select({ id: members.id, name: members.name })
      .from(members)
      .where(eq(members.id, memberId))
      .for('update')

    if (!member) {
      return { ok: false as const, error: t('errMemberNotFound') }
    }

    const [contributionTotal] = await tx
      .select({
        total: sql<number>`coalesce(sum(${contributions.amount}), 0)::int`,
      })
      .from(contributions)
      .where(
        and(
          eq(contributions.memberId, memberId),
          eq(contributions.status, 'approved'),
        ),
      )

    const [withdrawalTotal] = await tx
      .select({
        total: sql<number>`coalesce(sum(${withdrawals.amount}), 0)::int`,
      })
      .from(withdrawals)
      .where(eq(withdrawals.memberId, memberId))

    const balance =
      (contributionTotal?.total ?? 0) - (withdrawalTotal?.total ?? 0)

    if (amount > balance) {
      return {
        ok: false as const,
        error: t('errInsufficientBalance', {
          name: member.name,
          balance: formatDZD(Math.max(balance, 0)),
        }),
      }
    }

    await tx.insert(withdrawals).values({
      memberId,
      amount,
      withdrawnOn,
      note: note || null,
    })

    return { ok: true as const, name: member.name }
  })

  if (!result.ok) return invalid(result.error)

  return success(
    t('okWithdrawalRecorded', {
      name: result.name,
      amount: formatDZD(amount),
    }),
  )
}

export async function reviewContribution(input: {
  id: unknown
  decision: unknown
  note?: unknown
}): Promise<ActionResult> {
  const { t, formatDZD } = await getI18n()
  const guard = await adminGuard(t)
  if (!guard.ok) return invalid(guard.error)

  const id = parseWholeNumber(input?.id)
  const decision =
    input?.decision === 'approved' || input?.decision === 'rejected'
      ? input.decision
      : null
  const note = cleanText(input?.note)

  if (!id || !decision) return invalid(t('errReviewInvalid'))
  if (note.length > 240) return invalid(t('errNoteTooLong'))

  const [updated] = await db
    .update(contributions)
    .set({
      status: decision,
      reviewNote: decision === 'rejected' ? note || t('defaultRejectNote') : null,
      reviewedAt: new Date(),
    })
    .where(and(eq(contributions.id, id), eq(contributions.status, 'pending')))
    .returning({ amount: contributions.amount })

  if (!updated) return invalid(t('errAlreadyReviewed'))

  return success(
    decision === 'approved'
      ? t('okContributionApproved', { amount: formatDZD(updated.amount) })
      : t('okContributionRejected', { amount: formatDZD(updated.amount) }),
  )
}
