const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 128

/**
 * Password assigned when a member login is created.
 * Falls back to SEED_PASSWORD so existing local environments keep working.
 */
export function getDefaultMemberPassword(): string | null {
  const password =
    process.env.DEFAULT_MEMBER_PASSWORD || process.env.SEED_PASSWORD || ''

  if (
    password.length < MIN_PASSWORD_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    return null
  }

  return password
}
