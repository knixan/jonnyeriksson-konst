import { headers } from "next/headers";

// Best-effort rate limiting i processminnet — inte delat mellan flera
// serverinstanser och nollställs vid omstart, men räcker för att blockera
// enkel spam/skript-missbruk av publika formulär (kontakt, kassa) utan att
// dra in en extern store (Redis m.m.) för en butik med den här trafikvolymen.
const buckets = new Map<string, { count: number; resetAt: number }>();

// Städa bort gamla buckets då och då så Map:en inte växer obegränsat.
let lastSweep = Date.now();
function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwardedFor = h.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();
  return h.get("x-real-ip") ?? "unknown";
}
