import '../neon-dns-fallback.cjs'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDb = globalThis as unknown as {
  fundPool?: Pool
  fundDb?: ReturnType<typeof drizzle<typeof schema>>
}

const pool =
  globalForDb.fundPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  })

export const db = globalForDb.fundDb ?? drizzle(pool, { schema })

if (process.env.NODE_ENV !== 'production') {
  globalForDb.fundPool = pool
  globalForDb.fundDb = db
}
