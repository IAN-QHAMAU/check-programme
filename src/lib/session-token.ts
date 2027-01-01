import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_DAYS = 30;
const keys = new Map<string, Buffer>();

/** The signing key comes from the password, so changing the password signs everyone out. */
function key(password: string): Buffer {
  let k = keys.get(password);
  if (!k) keys.set(password, (k = scryptSync(password, "check-programme/session", 32)));
  return k;
}

export function safeEqual(a: string, b: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

const sign = (expires: string, password: string) =>
  createHmac("sha256", key(password)).update(expires).digest("base64url");

export function createToken(password: string, now = Date.now()): string {
  const expires = String(now + SESSION_DAYS * 86_400_000);
  return `${expires}.${sign(expires, password)}`;
}

export function verifyToken(token: string | undefined, password: string, now = Date.now()): boolean {
  const [expires, signature, extra] = (token ?? "").split(".");
  if (!expires || !signature || extra !== undefined || !/^\d+$/.test(expires)) return false;
  return safeEqual(signature, sign(expires, password)) && Number(expires) > now;
}
