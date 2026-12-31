import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { nextCookies } from 'better-auth/next-js'
import { admin } from 'better-auth/plugins'
import { db } from './db'
import * as schema from './db/schema'

export const auth = betterAuth({
  appName: 'Sandouq',
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
  },
  user: {
    additionalFields: {
      memberId: {
        type: 'number',
        required: false,
        input: false,
      },
    },
  },
  plugins: [
    admin({
      defaultRole: 'member',
      adminRoles: ['admin'],
      bannedUserMessage: 'This account is disabled. Contact the fund administrator.',
    }),
    nextCookies(),
  ],
})
