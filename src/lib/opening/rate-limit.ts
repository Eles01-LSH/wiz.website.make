import "server-only";

/**
 * 메모리 기반 간단한 요청 속도 제한. 서버리스 인스턴스별로 상태가 분리되기
 * 때문에 완벽한 전역 제한은 아니지만, 동일 인스턴스에 몰리는 과도한 반복
 * 제출/스크립트성 요청을 걷어내는 1차 방어선 역할을 한다.
 * (Redis 등 외부 저장소가 연결되면 그쪽으로 교체하는 것을 권장한다.)
 */
const hits = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): boolean {
  const now = Date.now();
  const timestamps = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    hits.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  hits.set(key, timestamps);

  // 메모리 누수 방지용 — 아주 가끔 오래된 키를 정리한다.
  if (hits.size > 5000 && Math.random() < 0.01) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t > windowMs)) hits.delete(k);
    }
  }

  return true;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
