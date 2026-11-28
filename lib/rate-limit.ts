import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

// Rate limiter pour les endpoints publics (anti-spam)
export const publicApiLimiter = new Ratelimit({
  redis: Redis.fromEnv(),
  timeout: 1500,
  limiter: Ratelimit.slidingWindow(5, '1h'), // 5 requêtes par heure
})

// Rate limiter pour les emails marketing (anti-abuse)
export const marketingLimiter = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1d'), // 10 campagnes par jour
})

export function getIP(request: Request): string {
  return (
    request.headers.get('x-forwarded-for') ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1'
  )
}

// Bounded, per-instance fallback when optional Upstash is not configured.
const attempts = new Map<string, { count: number; expires: number }>();
function localLimit(ip: string) {
  const now = Date.now();
  attempts.forEach((value, key) => {
    if (value.expires < now) attempts.delete(key);
  });
  const value = attempts.get(ip);
  if (value && value.count >= 5) return false;
  if (!value && attempts.size >= 5000) return false;
  attempts.set(ip, {
    count: (value?.count ?? 0) + 1,
    expires: value?.expires ?? now + 3600000,
  });
  return true;
}

export async function allowPublicSubmission(req: Request) {
  const ip = (req.headers.get('x-vercel-forwarded-for') || getIP(req)).split(',')[0].trim()
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const result = await publicApiLimiter.limit(ip)
      if (result.reason !== 'timeout') return result.success
    } catch {
      console.error('Distributed submission limiter unavailable')
    }
  }
  return localLimit(ip)
}
