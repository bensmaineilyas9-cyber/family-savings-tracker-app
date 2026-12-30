import {
  boolean,
  date,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  relation: text('relation').notNull(),
  phone: text('phone'),
  joinedOn: date('joined_on', { mode: 'string' }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const commitments = pgTable(
  'commitments',
  {
    id: serial('id').primaryKey(),
    memberId: integer('member_id')
      .notNull()
      .references(() => members.id),
    month: date('month', { mode: 'string' }).notNull(),
    amount: integer('amount').notNull(),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('commitments_member_id_month_unique').on(table.memberId, table.month),
  ],
)

export const contributions = pgTable('contributions', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id')
    .notNull()
    .references(() => members.id),
  amount: integer('amount').notNull(),
  paidOn: date('paid_on', { mode: 'string' }).notNull(),
  method: text('method').notNull(),
  recipient: text('recipient').notNull(),
  reference: text('reference'),
  receiptKey: text('receipt_key'),
  receiptFilename: text('receipt_filename'),
  note: text('note'),
  status: text('status').notNull().default('pending'),
  reviewNote: text('review_note'),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export type Member = typeof members.$inferSelect
export type Commitment = typeof commitments.$inferSelect
export type Contribution = typeof contributions.$inferSelect

export type PaymentMethod = 'cash' | 'transfer'
export type ContributionStatus = 'pending' | 'approved' | 'rejected'
