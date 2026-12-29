import { and, asc, desc, eq, gte, lte, sql, type SQL } from 'drizzle-orm'
import { db } from './db'
import { commitments, contributions, members, type Member } from './db/schema'
import { currentMonth, monthBounds } from './date'
import { percentOf } from './format'

export type CommitmentState =
  | 'met'
  | 'pending_review'
  | 'partial'
  | 'unpaid'
  | 'none'

export type ContributionRow = {
  id: number
  memberId: number
  memberName: string
  relation: string
  amount: number
  paidOn: string
  method: string
  recipient: string
  reference: string | null
  receiptFilename: string | null
  note: string | null
  status: string
  reviewNote: string | null
  reviewedAt: Date | null
  createdAt: Date
}

export type MonthTotals = {
  approved: number
  pending: number
  rejected: number
  approvedCount: number
  pendingCount: number
}

export type FundTotals = {
  approved: number
  pending: number
  approvedCount: number
  pendingCount: number
  firstMonth: string | null
}

export type CommitmentProgress = {
  memberId: number
  name: string
  relation: string
  expected: number
  declared: boolean
  sourceMonth: string | null
  paid: number
  pending: number
  remaining: number
  percent: number
  state: CommitmentState
}

export type MemberWithStats = Member & {
  expected: number
  declared: boolean
  total: number
  totalCount: number
}

const contributionSelection = {
  id: contributions.id,
  memberId: contributions.memberId,
  memberName: members.name,
  relation: members.relation,
  amount: contributions.amount,
  paidOn: contributions.paidOn,
  method: contributions.method,
  recipient: contributions.recipient,
  reference: contributions.reference,
  receiptFilename: contributions.receiptFilename,
  note: contributions.note,
  status: contributions.status,
  reviewNote: contributions.reviewNote,
  reviewedAt: contributions.reviewedAt,
  createdAt: contributions.createdAt,
}

export async function getMembers(): Promise<Member[]> {
  return db
    .select()
    .from(members)
    .orderBy(desc(members.isActive), asc(members.id))
}

export async function getActiveMembers(): Promise<Member[]> {
  return db
    .select()
    .from(members)
    .where(eq(members.isActive, true))
    .orderBy(asc(members.id))
}

/**
 * The amount each member is expected to contribute in `month`.
 * A member's latest declaration on or before that month applies,
 * so a commitment carries over until a new one is declared.
 */
export async function getExpectedCommitments(month: string) {
  const rows = await db
    .select({
      memberId: commitments.memberId,
      month: commitments.month,
      amount: commitments.amount,
    })
    .from(commitments)
    .where(lte(commitments.month, `${month}-01`))
    .orderBy(asc(commitments.month), asc(commitments.id))

  const expected = new Map<
    number,
    { amount: number; declared: boolean; sourceMonth: string }
  >()

  for (const row of rows) {
    const rowMonth = row.month.slice(0, 7)
    expected.set(row.memberId, {
      amount: row.amount,
      sourceMonth: rowMonth,
      declared: rowMonth === month,
    })
  }

  return expected
}

async function getMemberMonthSums(month: string) {
  const { start, end } = monthBounds(month)
  const rows = await db
    .select({
      memberId: contributions.memberId,
      paid: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'approved'), 0)::int`,
      pending: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'pending'), 0)::int`,
    })
    .from(contributions)
    .where(and(gte(contributions.paidOn, start), lte(contributions.paidOn, end)))
    .groupBy(contributions.memberId)

  return new Map(rows.map((row) => [row.memberId, row]))
}

export async function getMonthTotals(month: string): Promise<MonthTotals> {
  const { start, end } = monthBounds(month)
  const [row] = await db
    .select({
      approved: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'approved'), 0)::int`,
      pending: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'pending'), 0)::int`,
      rejected: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'rejected'), 0)::int`,
      approvedCount: sql<number>`(count(*) filter (where ${contributions.status} = 'approved'))::int`,
      pendingCount: sql<number>`(count(*) filter (where ${contributions.status} = 'pending'))::int`,
    })
    .from(contributions)
    .where(and(gte(contributions.paidOn, start), lte(contributions.paidOn, end)))

  return row ?? { approved: 0, pending: 0, rejected: 0, approvedCount: 0, pendingCount: 0 }
}

export async function getFundTotals(): Promise<FundTotals> {
  const [row] = await db
    .select({
      approved: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'approved'), 0)::int`,
      pending: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'pending'), 0)::int`,
      approvedCount: sql<number>`(count(*) filter (where ${contributions.status} = 'approved'))::int`,
      pendingCount: sql<number>`(count(*) filter (where ${contributions.status} = 'pending'))::int`,
      firstApproved: sql<string | null>`min(${contributions.paidOn}) filter (where ${contributions.status} = 'approved')`,
    })
    .from(contributions)

  return {
    approved: row?.approved ?? 0,
    pending: row?.pending ?? 0,
    approvedCount: row?.approvedCount ?? 0,
    pendingCount: row?.pendingCount ?? 0,
    firstMonth: row?.firstApproved ? row.firstApproved.slice(0, 7) : null,
  }
}

export async function getCommitmentProgress(month: string): Promise<CommitmentProgress[]> {
  const [activeMembers, expectedMap, monthSums] = await Promise.all([
    getActiveMembers(),
    getExpectedCommitments(month),
    getMemberMonthSums(month),
  ])

  return activeMembers.map((member) => {
    const expected = expectedMap.get(member.id)
    const expectedAmount = expected?.amount ?? 0
    const sums = monthSums.get(member.id) ?? { paid: 0, pending: 0 }
    const remaining = Math.max(expectedAmount - sums.paid, 0)

    let state: CommitmentState
    if (expectedAmount <= 0) state = 'none'
    else if (sums.paid >= expectedAmount) state = 'met'
    else if (sums.paid + sums.pending >= expectedAmount) state = 'pending_review'
    else if (sums.paid > 0) state = 'partial'
    else state = 'unpaid'

    return {
      memberId: member.id,
      name: member.name,
      relation: member.relation,
      expected: expectedAmount,
      declared: expected?.declared ?? false,
      sourceMonth: expected?.sourceMonth ?? null,
      paid: sums.paid,
      pending: sums.pending,
      remaining,
      percent: percentOf(sums.paid, expectedAmount),
      state,
    }
  })
}

export type ContributionFilters = {
  memberId?: number
  month?: string
  method?: string
  status?: string
}

export async function getContributions(
  filters: ContributionFilters = {},
  limit?: number,
): Promise<ContributionRow[]> {
  const conditions: SQL[] = []

  if (filters.memberId) conditions.push(eq(contributions.memberId, filters.memberId))
  if (filters.month) {
    const { start, end } = monthBounds(filters.month)
    conditions.push(gte(contributions.paidOn, start), lte(contributions.paidOn, end))
  }
  if (filters.method) conditions.push(eq(contributions.method, filters.method))
  if (filters.status) conditions.push(eq(contributions.status, filters.status))

  const query = db
    .select(contributionSelection)
    .from(contributions)
    .innerJoin(members, eq(contributions.memberId, members.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(contributions.paidOn), desc(contributions.id))

  return limit ? query.limit(limit) : query
}

export async function getRecentContributions(limit = 6): Promise<ContributionRow[]> {
  return getContributions({}, limit)
}

export async function getPendingContributions(): Promise<ContributionRow[]> {
  return db
    .select(contributionSelection)
    .from(contributions)
    .innerJoin(members, eq(contributions.memberId, members.id))
    .where(eq(contributions.status, 'pending'))
    .orderBy(asc(contributions.paidOn), asc(contributions.id))
}

export async function getMembersWithStats(month = currentMonth()): Promise<MemberWithStats[]> {
  const [allMembers, expectedMap, totals] = await Promise.all([
    getMembers(),
    getExpectedCommitments(month),
    db
      .select({
        memberId: contributions.memberId,
        total: sql<number>`coalesce(sum(${contributions.amount}), 0)::int`,
        totalCount: sql<number>`count(*)::int`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'approved'))
      .groupBy(contributions.memberId),
  ])

  const totalsMap = new Map(totals.map((row) => [row.memberId, row]))
  const memberTotals = totalsMap

  return allMembers.map((member) => {
    const expected = member.isActive ? expectedMap.get(member.id) : undefined
    const memberTotal = memberTotals.get(member.id)
    return {
      ...member,
      expected: expected?.amount ?? 0,
      declared: expected?.declared ?? false,
      total: memberTotal?.total ?? 0,
      totalCount: memberTotal?.totalCount ?? 0,
    }
  })
}
