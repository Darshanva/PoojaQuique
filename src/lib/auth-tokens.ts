import crypto from "crypto"

const SECRET = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET

function sign(payload: string) {
  if (!SECRET) throw new Error("AUTH_SECRET is not configured")
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url")
}

export function makeAuthToken(opts: { uid: string; email: string; purp: "reset" | "verify"; ttlMs: number }) {
  const exp = Date.now() + opts.ttlMs
  const payload = Buffer.from(JSON.stringify({ uid: opts.uid, email: opts.email, exp, purp: opts.purp })).toString("base64url")
  return `${payload}.${sign(payload)}`
}

export interface AuthTokenData { uid: string; email: string; exp: number; purp?: string }

export function verifyAuthToken(token: string): AuthTokenData | null {
  if (!SECRET) return null
  const [payload, sig] = token.split(".")
  if (!payload || !sig) return null
  const expected = sign(payload)
  try {
    const a = Buffer.from(sig); const b = Buffer.from(expected)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  } catch { return null }
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AuthTokenData
    if (!data?.uid || !data?.exp || Date.now() > data.exp) return null
    return data
  } catch { return null }
}
