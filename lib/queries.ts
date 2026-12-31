import { and, asc, desc, eq, gte, isNotNull, lte, sql, type SQL } from 'drizzle-orm'
import { db } from './db'
import {
  commitments,
  contributions,
  members,
  user as authUsers,
  withdrawals,
  type Member,
} from './db/schema'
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
  avatarUrl: string | null
  amount: number
  paidOn: string
  method: string
  receiptFilename: string | null
  note: string | null
  status: string
  reviewNote: string | null
  reviewedAt: Date | null
  createdAt: Date
}

export type WithdrawalRow = {
  id: number
  memberId: number
  memberName: string
  avatarUrl: string | null
  amount: number
  withdrawnOn: string
  note: string | null
  createdAt: Date
}

export type HistoryEntry =
  | ({ kind: 'contribution' } & ContributionRow)
  | ({ kind: 'withdrawal' } & WithdrawalRow)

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
  withdrawn: number
  balance: number
  approvedCount: number
  pendingCount: number
  withdrawnCount: number
  firstMonth: string | null
}

export type CommitmentProgress = {
  memberId: number
  name: string
  avatarUrl: string | null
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
  withdrawn: number
  withdrawalCount: number
  balance: number
}

const contributionSelection = {
  id: contributions.id,
  memberId: contributions.memberId,
  memberName: members.name,
  avatarUrl: members.avatarUrl,
  amount: contributions.amount,
  paidOn: contributions.paidOn,
  method: contributions.method,
  receiptFilename: contributions.receiptFilename,
  note: contributions.note,
  status: contributions.status,
  reviewNote: contributions.reviewNote,
  reviewedAt: contributions.reviewedAt,
  createdAt: contributions.createdAt,
}

const withdrawalSelection = {
  id: withdrawals.id,
  memberId: withdrawals.memberId,
  memberName: members.name,
  avatarUrl: members.avatarUrl,
  amount: withdrawals.amount,
  withdrawnOn: withdrawals.withdrawnOn,
  note: withdrawals.note,
  createdAt: withdrawals.createdAt,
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

export async function getMemberProfile(id: number) {
  const [member] = await db
    .select({
      id: members.id,
      joinedOn: members.joinedOn,
    })
    .from(members)
    .where(eq(members.id, id))
    .limit(1)

  return member ?? null
}

export async function getMemberLogins(): Promise<
  Map<number, { userId: string; email: string }>
> {
  const rows = await db
    .select({
      memberId: authUsers.memberId,
      userId: authUsers.id,
      email: authUsers.email,
    })
    .from(authUsers)
    .where(isNotNull(authUsers.memberId))

  return new Map(
    rows
      .filter((row): row is typeof row & { memberId: number } => row.memberId !== null)
      .map((row) => [row.memberId, { userId: row.userId, email: row.email }]),
  )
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

export async function getMonthTotals(
  month: string,
  memberId?: number,
): Promise<MonthTotals> {
  const { start, end } = monthBounds(month)
  const conditions = [gte(contributions.paidOn, start), lte(contributions.paidOn, end)]
  if (memberId) conditions.push(eq(contributions.memberId, memberId))

  const [row] = await db
    .select({
      approved: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'approved'), 0)::int`,
      pending: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'pending'), 0)::int`,
      rejected: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'rejected'), 0)::int`,
      approvedCount: sql<number>`(count(*) filter (where ${contributions.status} = 'approved'))::int`,
      pendingCount: sql<number>`(count(*) filter (where ${contributions.status} = 'pending'))::int`,
    })
    .from(contributions)
    .where(and(...conditions))

  return row ?? { approved: 0, pending: 0, rejected: 0, approvedCount: 0, pendingCount: 0 }
}

export async function getFundTotals(): Promise<FundTotals> {
  const [[row], [withdrawalRow]] = await Promise.all([
    db
      .select({
        approved: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'approved'), 0)::int`,
        pending: sql<number>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'pending'), 0)::int`,
        approvedCount: sql<number>`(count(*) filter (where ${contributions.status} = 'approved'))::int`,
        pendingCount: sql<number>`(count(*) filter (where ${contributions.status} = 'pending'))::int`,
        firstApproved: sql<string | null>`min(${contributions.paidOn}) filter (where ${contributions.status} = 'approved')`,
      })
      .from(contributions),
    db
      .select({
        withdrawn: sql<number>`coalesce(sum(${withdrawals.amount}), 0)::int`,
        withdrawnCount: sql<number>`count(*)::int`,
      })
      .from(withdrawals),
  ])

  const approved = row?.approved ?? 0
  const withdrawn = withdrawalRow?.withdrawn ?? 0

  return {
    approved,
    pending: row?.pending ?? 0,
    withdrawn,
    balance: approved - withdrawn,
    approvedCount: row?.approvedCount ?? 0,
    pendingCount: row?.pendingCount ?? 0,
    withdrawnCount: withdrawalRow?.withdrawnCount ?? 0,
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
      avatarUrl: member.avatarUrl,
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

export type WithdrawalFilters = {
  memberId?: number
  month?: string
}

export async function getWithdrawals(
  filters: WithdrawalFilters = {},
  limit?: number,
): Promise<WithdrawalRow[]> {
  const conditions: SQL[] = []

  if (filters.memberId) conditions.push(eq(withdrawals.memberId, filters.memberId))
  if (filters.month) {
    const { start, end } = monthBounds(filters.month)
    conditions.push(
      gte(withdrawals.withdrawnOn, start),
      lte(withdrawals.withdrawnOn, end),
    )
  }

  const query = db
    .select(withdrawalSelection)
    .from(withdrawals)
    .innerJoin(members, eq(withdrawals.memberId, members.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(withdrawals.withdrawnOn), desc(withdrawals.id))

  return limit ? query.limit(limit) : query
}

export type HistoryFilters = {
  memberId?: number
  month?: string
  type?: 'contribution' | 'withdrawal'
  method?: string
  status?: string
}

export async function getHistoryEntries(
  filters: HistoryFilters = {},
): Promise<HistoryEntry[]> {
  const includeContributions = filters.type !== 'withdrawal'
  const includeWithdrawals =
    filters.type === 'withdrawal' ||
    (!filters.type && !filters.method && !filters.status)

  const [contributionRows, withdrawalRows] = await Promise.all([
    includeContributions
      ? getContributions({
          memberId: filters.memberId,
          month: filters.month,
          method: filters.method,
          status: filters.status,
        })
      : Promise.resolve([]),
    includeWithdrawals
      ? getWithdrawals({
          memberId: filters.memberId,
          month: filters.month,
        })
      : Promise.resolve([]),
  ])

  const entries: HistoryEntry[] = [
    ...contributionRows.map((row) => ({ kind: 'contribution' as const, ...row })),
    ...withdrawalRows.map((row) => ({ kind: 'withdrawal' as const, ...row })),
  ]

  entries.sort((a, b) => {
    const dateA = a.kind === 'contribution' ? a.paidOn : a.withdrawnOn
    const dateB = b.kind === 'contribution' ? b.paidOn : b.withdrawnOn
    if (dateA !== dateB) return dateB.localeCompare(dateA)
    const createdDiff = b.createdAt.getTime() - a.createdAt.getTime()
    if (createdDiff !== 0) return createdDiff
    return b.id - a.id
  })

  return entries
}

export async function getRecentContributions(limit = 6): Promise<ContributionRow[]> {
  return getContributions({}, limit)
}

export async function getPendingContributions(
  memberId?: number,
): Promise<ContributionRow[]> {
  const conditions = [eq(contributions.status, 'pending')]
  if (memberId) conditions.push(eq(contributions.memberId, memberId))

  return db
    .select(contributionSelection)
    .from(contributions)
    .innerJoin(members, eq(contributions.memberId, members.id))
    .where(and(...conditions))
    .orderBy(asc(contributions.paidOn), asc(contributions.id))
}

export async function getMembersWithStats(month = currentMonth()): Promise<MemberWithStats[]> {
  const [allMembers, expectedMap, totals, withdrawalTotals] = await Promise.all([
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
    db
      .select({
        memberId: withdrawals.memberId,
        total: sql<number>`coalesce(sum(${withdrawals.amount}), 0)::int`,
        totalCount: sql<number>`count(*)::int`,
      })
      .from(withdrawals)
      .groupBy(withdrawals.memberId),
  ])

  const totalsMap = new Map(totals.map((row) => [row.memberId, row]))
  const withdrawalTotalsMap = new Map(
    withdrawalTotals.map((row) => [row.memberId, row]),
  )

  return allMembers.map((member) => {
    const expected = member.isActive ? expectedMap.get(member.id) : undefined
    const memberTotal = totalsMap.get(member.id)
    const memberWithdrawals = withdrawalTotalsMap.get(member.id)
    const total = memberTotal?.total ?? 0
    const withdrawn = memberWithdrawals?.total ?? 0
    return {
      ...member,
      expected: expected?.amount ?? 0,
      declared: expected?.declared ?? false,
      total,
      totalCount: memberTotal?.totalCount ?? 0,
      withdrawn,
      withdrawalCount: memberWithdrawals?.totalCount ?? 0,
      balance: total - withdrawn,
    }
  })
}
