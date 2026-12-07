import bcrypt from "bcryptjs"

const SALT_ROUNDS = 10

/** Hash a plain-text password. Never store the plain value. */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

/** Compare plain password against a bcrypt hash. Non-bcrypt stored values never match. */
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  if (!plain || !hash || !hash.startsWith("$2")) return false
  return bcrypt.compare(plain, hash)
}
