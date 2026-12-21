const buckets = new Map<string, { until: number; count: number }>();
export function allow(key: string, limit: number, now = Date.now()) {
  let b = buckets.get(key);
  if (!b || now >= b.until) {
    if (buckets.size >= 2048) {
      for (const [k, v] of buckets) if (v.until <= now) buckets.delete(k);
      if (buckets.size >= 2048) return false;
    }
    b = { count: 0, until: now + 60000 };
    buckets.set(key, b);
  }
  return ++b.count <= limit;
}
