'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from './db'
import { commitments, contributions, members } from './db/schema'
import { currentMonth, isValidDateKey, isValidMonthKey, todayKey } from './date'
import { getI18n } from './i18n/server'
import { deleteReceipt, extractReceiptRecipient, putReceipt, readPdfUpload } from './receipts'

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

export async function createMember(input: {
  name: unknown
  relation: unknown
  phone?: unknown
  monthlyAmount?: unknown
}): Promise<ActionResult> {
  const { t } = await getI18n()
  const name = cleanText(input?.name)
  const relation = cleanText(input?.relation)
  const phone = cleanText(input?.phone)

  if (name.length < 2 || name.length > 60) return invalid(t('errName'))
  if (relation.length < 2 || relation.length > 40) return invalid(t('errRelation'))
  if (phone.length > 30) return invalid(t('errPhone'))

  let monthlyAmount: number | null = null
  const rawAmount = input?.monthlyAmount
  if (rawAmount !== undefined && rawAmount !== null && rawAmount !== '') {
    monthlyAmount = parseWholeNumber(rawAmount)
    if (monthlyAmount === null || monthlyAmount < 0 || monthlyAmount > MAX_AMOUNT) {
      return invalid(t('errMonthly'))
    }
  }

  const [created] = await db
    .insert(members)
    .values({ name, relation, phone: phone || null, joinedOn: todayKey() })
    .returning({ id: members.id })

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
  relation: unknown
  phone?: unknown
}): Promise<ActionResult> {
  const { t } = await getI18n()
  const id = parseWholeNumber(input?.id)
  const name = cleanText(input?.name)
  const relation = cleanText(input?.relation)
  const phone = cleanText(input?.phone)

  if (!id) return invalid(t('errMemberNotFound'))
  if (name.length < 2 || name.length > 60) return invalid(t('errName'))
  if (relation.length < 2 || relation.length > 40) return invalid(t('errRelation'))
  if (phone.length > 30) return invalid(t('errPhone'))

  const [updated] = await db
    .update(members)
    .set({ name, relation, phone: phone || null })
    .where(eq(members.id, id))
    .returning({ id: members.id })

  if (!updated) return invalid(t('errMemberNotFound'))
  return success(t('okMemberUpdated', { name }))
}

export async function setMemberActive(input: {
  id: unknown
  isActive: unknown
}): Promise<ActionResult> {
  const { t } = await getI18n()
  const id = parseWholeNumber(input?.id)
  if (!id) return invalid(t('errMemberNotFound'))

  const isActive = input?.isActive === true
  const [updated] = await db
    .update(members)
    .set({ isActive })
    .where(eq(members.id, id))
    .returning({ name: members.name })

  if (!updated) return invalid(t('errMemberNotFound'))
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
  recipient: unknown
  reference?: unknown
  receipt?: unknown
}): Promise<ActionResult> {
  const { t, formatDZD } = await getI18n()
  const memberId = parseWholeNumber(input?.memberId)
  const amount = parseWholeNumber(input?.amount)
  const paidOn = isValidDateKey(input?.paidOn) ? input.paidOn : null
  const method =
    input?.method === 'cash' || input?.method === 'transfer' ? input.method : null
  const recipient = cleanText(input?.recipient)
  const reference = cleanText(input?.reference)

  if (!memberId) return invalid(t('chooseMemberError'))
  if (amount === null || amount < 1 || amount > MAX_AMOUNT) {
    return invalid(t('errAmountPositive'))
  }
  if (!paidOn) return invalid(t('errPaidOn'))
  if (paidOn > todayKey()) return invalid(t('errFutureDate'))
  if (!method) return invalid(t('errMethod'))
  if (recipient.length < 2 || recipient.length > 80) return invalid(t('errRecipient'))
  if (reference.length > 60) return invalid(t('errReference'))

  const upload = await readPdfUpload(input?.receipt)
  if (!upload.ok) {
    if (upload.reason === 'size') return invalid(t('receiptTooLarge'))
    if (upload.reason !== 'missing') return invalid(t('errReceiptInvalid'))
  }
  if (method === 'transfer' && reference.length < 2) {
    return invalid(t('errReferenceRequired'))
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
      recipient,
      reference: reference || null,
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

export type ReceiptScanResult =
  | { ok: true; recipient: string | null }
  | { ok: false; error: string }

export async function scanReceiptRecipient(input: {
  file: unknown
}): Promise<ReceiptScanResult> {
  const { t } = await getI18n()
  const upload = await readPdfUpload(input?.file)

  if (!upload.ok) {
    if (upload.reason === 'missing') return { ok: true, recipient: null }
    return {
      ok: false,
      error: upload.reason === 'size' ? t('receiptTooLarge') : t('receiptNotPdf'),
    }
  }

  return { ok: true, recipient: await extractReceiptRecipient(upload.bytes) }
}

export async function reviewContribution(input: {
  id: unknown
  decision: unknown
  note?: unknown
}): Promise<ActionResult> {
  const { t, formatDZD } = await getI18n()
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
