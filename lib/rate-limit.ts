const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 5
const MAX_TRACKED = 5000

// In-memory limiter: effective for a single Node process, which matches Hostinger Cloud Node hosting.
const hits = new Map<string, number[]>()

const GLOBAL_KEY = '__all__'
const GLOBAL_MAX_REQUESTS = 60

export function checkRateLimit(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) || []).filter((time) => now - time < WINDOW_MS)
  const globalRecent = (hits.get(GLOBAL_KEY) || []).filter((time) => now - time < WINDOW_MS)

  if (globalRecent.length >= GLOBAL_MAX_REQUESTS) {
    hits.set(GLOBAL_KEY, globalRecent)
    return { allowed: false, retryAfterSeconds: Math.ceil((globalRecent[0] + WINDOW_MS - now) / 1000) }
  }

  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent)
    return { allowed: false, retryAfterSeconds: Math.ceil((recent[0] + WINDOW_MS - now) / 1000) }
  }

  recent.push(now)
  hits.set(key, recent)

  if (hits.size > MAX_TRACKED) {
    for (const [storedKey, times] of hits) {
      if (times.every((time) => now - time >= WINDOW_MS)) hits.delete(storedKey)
    }
  }
  return { allowed: true, retryAfterSeconds: 0 }
}
