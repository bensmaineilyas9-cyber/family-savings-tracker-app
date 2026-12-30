import '../lib/neon-dns-fallback.cjs'
import { Client } from 'pg'

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!connectionString) {
  console.error('DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/seed.mjs')
  process.exit(1)
}

const force = process.argv.includes('--force')
const now = new Date()

const pad = (value) => String(value).padStart(2, '0')
const dayKey = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`
const addDays = (dateKey, days) => {
  const [y, m, d] = dateKey.split('-').map(Number)
  const next = new Date(y, m - 1, d + days)
  return dayKey(next.getFullYear(), next.getMonth() + 1, next.getDate())
}

function monthAt(offset) {
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  return {
    offset,
    key: `${y}-${pad(m)}`,
    first: dayKey(y, m, 1),
    compact: `${y}${pad(m)}`,
  }
}

const current = monthAt(0)
const today = dayKey(now.getFullYear(), now.getMonth() + 1, now.getDate())
const months = [-5, -4, -3, -2, -1, 0].map(monthAt)

const MEMBERS = [
  { name: 'كريم بن علي', relation: 'الأب', phone: '0550 12 34 56', monthly: 15000, active: true, since: -9, method: 'transfer' },
  { name: 'نادية بن علي', relation: 'الأم', phone: '0661 22 45 78', monthly: 12000, active: true, since: -9, method: 'cash' },
  { name: 'ياسين بن علي', relation: 'الابن', phone: '0770 33 21 09', monthly: 8000, active: true, since: -8, method: 'transfer' },
  { name: 'أمينة بن علي', relation: 'الابنة', phone: null, monthly: 6000, active: true, since: -7, method: 'cash' },
  { name: 'فريد بن علي', relation: 'العم', phone: '0555 64 20 31', monthly: 10000, active: true, since: -6, method: 'cash' },
  { name: 'ليلى بن علي', relation: 'العمة', phone: '0669 87 14 02', monthly: 7000, active: true, since: -6, method: 'transfer' },
  { name: 'سمير بن علي', relation: 'ابن العم', phone: null, monthly: 5000, active: false, since: -5, method: 'cash' },
]

function commitmentFor(member, month) {
  // Samir left the fund after August.
  if (!member.active && month.offset > -4) return null
  // Amina raised her commitment in September.
  if (member.name === 'أمينة بن علي') return month.offset <= -4 ? 4000 : 6000
  return member.monthly
}

function paymentDay(memberIndex, month) {
  const day = 2 + ((memberIndex * 2 + (month.offset + 5) * 3) % 10)
  return month.offset === 0 ? Math.min(day, now.getDate()) : day
}

const client = new Client({ connectionString })
await client.connect()

try {
  const existing = await client.query('select count(*)::int as count from members')
  if (existing.rows[0].count > 0 && !force) {
    console.log(`Seed skipped: ${existing.rows[0].count} members already exist. Use --force to reseed.`)
    process.exit(0)
  }

  await client.query('begin')
  if (force) {
    await client.query('truncate contributions, commitments, members restart identity')
  }

  const ids = new Map()

  for (const member of MEMBERS) {
    const joined = monthAt(member.since).first
    const result = await client.query(
      `insert into members (name, relation, phone, joined_on, is_active) values ($1, $2, $3, $4, $5) returning id`,
      [member.name, member.relation, member.phone, joined, member.active],
    )
    ids.set(member.name, result.rows[0].id)
  }

  for (const member of MEMBERS) {
    for (const month of months) {
      const amount = commitmentFor(member, month)
      if (amount === null) continue
      await client.query(
        `insert into commitments (member_id, month, amount) values ($1, $2, $3) on conflict (member_id, month) do nothing`,
        [ids.get(member.name), month.first, amount],
      )
    }
  }

  const insertContribution = async ({
    memberName,
    amount,
    paidOn,
    method,
    recipient,
    reference = null,
    note = null,
    status = 'approved',
    reviewNote = null,
    reviewed = true,
  }) => {
    const created = new Date(`${paidOn}T19:30:00`)
    const reviewedAt =
      status === 'pending' || !reviewed
        ? null
        : new Date(new Date(`${addDays(paidOn, 1)}T10:15:00`))
    await client.query(
      `insert into contributions
        (member_id, amount, paid_on, method, recipient, reference, note, status, review_note, reviewed_at, created_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        ids.get(memberName),
        amount,
        paidOn,
        method,
        recipient,
        reference,
        note,
        status,
        reviewNote,
        reviewedAt,
        created,
      ],
    )
  }

  for (let memberIndex = 0; memberIndex < MEMBERS.length; memberIndex++) {
    const member = MEMBERS[memberIndex]
    const recipient = member.name === 'كريم بن علي' ? 'نادية بن علي' : 'كريم بن علي'

    for (const month of months) {
      const expected = commitmentFor(member, month)
      if (expected === null) continue

      // Current month is tracked separately below so every state is represented.
      if (month.offset === 0) continue

      let amount = expected
      // Leila fell short in November.
      if (member.name === 'ليلى بن علي' && month.offset === -1) amount = 5000

      const paidOn = dayKey(
        Number(month.first.slice(0, 4)),
        Number(month.first.slice(5, 7)),
        paymentDay(memberIndex, month),
      )

      await insertContribution({
        memberName: member.name,
        amount,
        paidOn,
        method: member.method,
        recipient,
        reference: member.method === 'transfer' ? recipient : null,
      })
    }
  }

  const currentDay = (day) => Math.min(day, now.getDate())
  const thisMonthDay = (day) => dayKey(Number(current.key.slice(0, 4)), Number(current.key.slice(5, 7)), currentDay(day))

  const currentPlan = [
    { member: 'كريم بن علي', amount: 15000, day: 2, method: 'transfer', status: 'approved', recipient: 'نادية بن علي' },
    { member: 'نادية بن علي', amount: 12000, day: 4, method: 'cash', status: 'approved' },
    { member: 'ياسين بن علي', amount: 8000, day: 7, method: 'transfer', status: 'approved' },
    { member: 'فريد بن علي', amount: 10000, day: 11, method: 'cash', status: 'approved' },
    { member: 'فريد بن علي', amount: 10000, day: 12, method: 'cash', status: 'rejected', reviewNote: 'قيد مكرر — سبق تسجيل الدفعة النقدية البالغة 10,000 دج في اليوم السابق.' },
    { member: 'أمينة بن علي', amount: 6000, day: 13, method: 'cash', status: 'pending' },
    { member: 'ليلى بن علي', amount: 4000, day: 16, method: 'cash', status: 'approved' },
  ]

  for (const entry of currentPlan) {
    const recipient = entry.recipient ?? (entry.member === 'كريم بن علي' ? 'نادية بن علي' : 'كريم بن علي')
    const paidOn = thisMonthDay(entry.day)
    await insertContribution({
      memberName: entry.member,
      amount: entry.amount,
      paidOn,
      method: entry.method,
      recipient,
      reference: entry.method === 'transfer' ? recipient : null,
      status: entry.status,
      reviewNote: entry.reviewNote ?? null,
      reviewed: entry.status === 'approved',
    })
  }

  await client.query('commit')

  const summary = await client.query(`
    select status, count(*)::int as count, coalesce(sum(amount), 0)::int as total
    from contributions group by status order by status
  `)
  console.log('Seeded family fund sample data (today =', today, ')')
  for (const row of summary.rows) {
    console.log(`  ${row.status}: ${row.count} contributions, ${row.total} DZD`)
  }
} catch (error) {
  await client.query('rollback').catch(() => {})
  console.error('Seed failed:', error)
  process.exitCode = 1
} finally {
  await client.end()
}
