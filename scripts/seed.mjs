import '../lib/neon-dns-fallback.cjs'
import { randomUUID } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { Client } from 'pg'

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!connectionString) {
  console.error('DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/seed.mjs')
  process.exit(1)
}

const force = process.argv.includes('--force')
const seedPassword = process.env.SEED_PASSWORD ?? ''

const MEMBERS = [
  { name: 'Bassem', email: 'bassem@bens.sandouq', monthly: 60000, role: 'member' },
  { name: 'Maissa', email: 'maissa@bens.sandouq', monthly: 60000, role: 'member' },
  { name: 'Faycel', email: 'faycel@bens.sandouq', monthly: 60000, role: 'member' },
  { name: 'Chaima', email: 'chaima@bens.sandouq', monthly: 20000, role: 'admin' },
  { name: 'Rim', email: 'rim@bens.sandouq', monthly: 50000, role: 'member' },
]

function avatarUrl(name) {
  const query = new URLSearchParams({
    seed: name,
    size: '128',
    backgroundColor: 'b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf',
  })
  return `https://api.dicebear.com/9.x/identicon/svg?${query.toString()}`
}

const now = new Date()
const pad = (value) => String(value).padStart(2, '0')
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
const currentMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`

const client = new Client({ connectionString })
await client.connect()

try {
  const existing = await client.query('select count(*)::int as count from members')
  if (existing.rows[0].count > 0 && !force) {
    console.log(
      `Seed skipped: ${existing.rows[0].count} members already exist. Use --force to reseed.`,
    )
    process.exit(0)
  }

  if (seedPassword.length < 8 || seedPassword.length > 128) {
    throw new Error(
      'SEED_PASSWORD must be set to a password between 8 and 128 characters (see .env.example).',
    )
  }

  await client.query('begin')

  if (force) {
    await client.query(
      'truncate "verification", "session", "account", "user", withdrawals, contributions, commitments, members restart identity cascade',
    )
  }

  for (const member of MEMBERS) {
    const avatar = avatarUrl(member.name)
    const memberResult = await client.query(
      `insert into members (name, avatar_url, joined_on, is_active)
       values ($1, $2, $3, true)
       returning id`,
      [member.name, avatar, today],
    )
    const memberId = memberResult.rows[0].id

    await client.query(
      `insert into commitments (member_id, month, amount)
       values ($1, $2, $3)`,
      [memberId, currentMonth, member.monthly],
    )

    const userId = randomUUID()
    const passwordHash = await hashPassword(seedPassword)

    await client.query(
      `insert into "user"
         (id, name, email, email_verified, image, role, banned, member_id, created_at, updated_at)
       values ($1, $2, $3, true, $4, $5, false, $6, $7, $7)`,
      [userId, member.name, member.email, avatar, member.role, memberId, now],
    )

    await client.query(
      `insert into "account"
         (id, account_id, provider_id, user_id, password, created_at, updated_at)
       values ($1, $2, 'credential', $2, $3, $4, $4)`,
      [randomUUID(), userId, passwordHash, now],
    )
  }

  await client.query('commit')

  const summary = await client.query(`
    select
      (select count(*)::int from members) as members,
      (select count(*)::int from contributions) as contributions,
      (select count(*)::int from withdrawals) as withdrawals,
      (select count(*)::int from "user") as users,
      (select count(*)::int from "user" where role = 'admin') as admins,
      (select coalesce(sum(amount), 0)::int from commitments where month = $1) as monthly_total
  `, [currentMonth])
  const counts = summary.rows[0]

  console.log(`Seeded ${counts.members} members with monthly commitments (${counts.monthly_total} DZD total).`)
  console.log(`  login accounts: ${counts.users} (${counts.admins} admin)`)
  console.log(`  commitments for ${currentMonth.slice(0, 7)}: ${counts.members}`)
  console.log(`  contributions: ${counts.contributions}`)
  console.log(`  withdrawals: ${counts.withdrawals}`)
  if (force) {
    console.log('Existing data, login accounts, and sessions were cleared by --force.')
  }
} catch (error) {
  await client.query('rollback').catch(() => {})
  console.error('Seed failed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await client.end()
}
