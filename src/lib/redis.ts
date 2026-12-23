const URL = process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN

type RedisValue = string | number | null | Array<string | number | null>

async function redisCommand<T = unknown>(command: RedisValue[]): Promise<T | null> {
  if (!URL || !TOKEN) return null
  const res = await fetch(`${URL}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`Redis error ${res.status}`)
  const data = (await res.json()) as { result?: T; error?: string }
  if (data.error) throw new Error(data.error)
  return (data.result as T) ?? null
}

export async function redisGet(key: string): Promise<string | null> {
  return redisCommand<string | null>(["GET", key])
}

export async function redisSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
  if (ttlSeconds) await redisCommand(["SET", key, value, "EX", ttlSeconds])
  else await redisCommand(["SET", key, value])
}

export async function redisDel(key: string): Promise<void> {
  await redisCommand(["DEL", key])
}

export async function redisIncr(key: string): Promise<number> {
  const v = await redisCommand<number>(["INCR", key])
  return Number(v || 0)
}

export async function redisExpire(key: string, ttlSeconds: number): Promise<void> {
  await redisCommand(["EXPIRE", key, ttlSeconds])
}

export async function rateLimit(identifier: string, limit: number, windowSeconds: number) {
  // Fail open if Redis not configured, but logically enforce when configured.
  if (!URL || !TOKEN) return { ok: true, remaining: limit, limit }
  const key = `rl:${identifier}`
  const count = await redisIncr(key)
  if (count === 1) await redisExpire(key, windowSeconds)
  const remaining = Math.max(0, limit - count)
  return { ok: count <= limit, remaining, limit }
}

export function isRedisConfigured() {
  return Boolean(URL && TOKEN)
}


export async function redisSetNx(key: string, value: string, ttlSeconds: number): Promise<boolean> {
  // Returns true only if key was set (i.e. first time). Fail-open when Redis not configured.
  if (!URL || !TOKEN) return true
  const v = await redisCommand<string | null>(["SET", key, value, "EX", ttlSeconds, "NX"])
  return v === "OK"
}
