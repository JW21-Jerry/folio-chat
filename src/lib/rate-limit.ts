interface RateLimitEntry {
  timestamps: number[];
}

const WINDOW_MS = 60_000; // 1분
const MAX_REQUESTS = 10; // IP당 분당 10회

const store = new Map<string, RateLimitEntry>();

export function checkChatRateLimit(ip: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
} {
  const now = Date.now();
  const entry = store.get(ip) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => now - ts < WINDOW_MS);

  if (entry.timestamps.length >= MAX_REQUESTS) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    store.set(ip, entry);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  entry.timestamps.push(now);
  store.set(ip, entry);

  // 메모리 누수 방지: 오래된 키 정리
  if (store.size > 1000) {
    for (const [key, val] of store.entries()) {
      if (val.timestamps.every((ts) => now - ts >= WINDOW_MS)) {
        store.delete(key);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS - entry.timestamps.length),
    retryAfterSec: 0,
  };
}
