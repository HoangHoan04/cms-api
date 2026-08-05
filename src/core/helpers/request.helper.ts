export function normalizeIp(ip: string): string {
  if (!ip) return '';
  const trimmed = ip.trim();
  if (trimmed.startsWith('::ffff:')) {
    return trimmed.slice(7);
  }
  return trimmed;
}

export function isPrivateOrLocalIp(ip: string): boolean {
  const normalized = normalizeIp(ip);
  if (!normalized) return true;
  if (normalized === '::1' || normalized === '127.0.0.1' || normalized === 'localhost') {
    return true;
  }
  if (normalized.startsWith('10.')) return true;
  if (normalized.startsWith('192.168.')) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(normalized)) return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
  return false;
}

export function getClientIp(req: {
  headers?: Record<string, string | string[] | undefined>;
  ip?: string;
  socket?: { remoteAddress?: string };
  connection?: { remoteAddress?: string };
}): string {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (forwarded) {
    const first = String(forwarded).split(',')[0]?.trim();
    if (first) return normalizeIp(first);
  }

  const realIp = req.headers?.['x-real-ip'];
  if (realIp) return normalizeIp(String(realIp));

  const cfIp = req.headers?.['cf-connecting-ip'];
  if (cfIp) return normalizeIp(String(cfIp));

  return normalizeIp(
    req.ip || req.socket?.remoteAddress || req.connection?.remoteAddress || '',
  );
}
