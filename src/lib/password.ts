import bcrypt from "bcryptjs"

const SALT_ROUNDS = 10

/** Hash a plain-text password. Never store the plain value. */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

/** Compare plain password against a stored hash. */
export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  if (!plain || !hash) return false
  // Support legacy plain-text demo values during migration
  if (!hash.startsWith("$2")) {
    return plain === hash
  }
  return bcrypt.compare(plain, hash)
}

/** Sync helpers for client-side localStorage demo mode. */
export function hashPasswordSync(plain: string): string {
  return bcrypt.hashSync(plain, SALT_ROUNDS)
}

export function verifyPasswordSync(plain: string, hash: string): boolean {
  if (!plain || !hash) return false
  if (!hash.startsWith("$2")) {
    return plain === hash
  }
  return bcrypt.compareSync(plain, hash)
}
