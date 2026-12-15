import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Lösenordsskyddet för /intervju.
 *
 * Lösenordet sätts i miljövariabeln INTERVJU_PASSWORD (på Fly: `fly secrets set INTERVJU_PASSWORD=...`).
 * I utvecklingsläge utan variabel används "intervju". I produktion utan variabel är delen stängd.
 * Inloggningen sparas i en signerad cookie; byts lösenordet blir alla gamla inloggningar ogiltiga.
 */

export const SESSION_COOKIE = "avtryck_intervju";
export const SESSION_DAYS = 30;

export function configuredPassword(): string | null {
  const p = process.env.INTERVJU_PASSWORD?.trim();
  if (p) return p;
  return process.env.NODE_ENV === "production" ? null : "intervju";
}

function secret(password: string): Buffer {
  return createHash("sha256").update(`avtryck-intervju:${process.env.INTERVJU_SECRET ?? ""}:${password}`).digest();
}

function sign(payload: string, password: string): string {
  return createHmac("sha256", secret(password)).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(attempt: string): boolean {
  const p = configuredPassword();
  if (!p) return false;
  const a = createHash("sha256").update(attempt).digest();
  const b = createHash("sha256").update(p).digest();
  return timingSafeEqual(a, b);
}

export function createSessionToken(now = Date.now()): string | null {
  const p = configuredPassword();
  if (!p) return null;
  const expires = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `v1.${expires}`;
  return `${payload}.${sign(payload, p)}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): boolean {
  const p = configuredPassword();
  if (!p || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || expires < now) return false;
  return safeEqual(parts[2], sign(`${parts[0]}.${parts[1]}`, p));
}

/** Kontroll i varje API-anrop, utöver proxyn. */
export function isAuthorized(req: Request): boolean {
  const cookie = req.headers.get("cookie") ?? "";
  const match = cookie.split(/;\s*/).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  return verifySessionToken(match ? decodeURIComponent(match.slice(SESSION_COOKIE.length + 1)) : null);
}

export function unauthorized(): Response {
  return Response.json({ error: "Inte inloggad" }, { status: 401, headers: { "cache-control": "no-store" } });
}
