import { checkPassword, configuredPassword, createSessionToken, SESSION_COOKIE, SESSION_DAYS } from "@/server/interview/auth";

// Enkel broms mot gissning av lösenord: högst 10 felaktiga försök per IP och kvart.
const attempts = new Map<string, { count: number; until: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("fly-client-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.until > now && a.count >= 10) {
    return Response.json({ error: "För många försök. Vänta en stund och försök igen." }, { status: 429 });
  }
  if (!configuredPassword()) {
    return Response.json({ error: "Lösenord är inte konfigurerat på servern (INTERVJU_PASSWORD)." }, { status: 503 });
  }
  let password = "";
  try {
    const body = (await req.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    password = "";
  }
  if (!checkPassword(password)) {
    const next = a && a.until > now ? { count: a.count + 1, until: a.until } : { count: 1, until: now + 15 * 60 * 1000 };
    attempts.set(ip, next);
    await new Promise((r) => setTimeout(r, 400));
    return Response.json({ error: "Fel lösenord." }, { status: 401 });
  }
  attempts.delete(ip);
  const token = createSessionToken()!;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "content-type": "application/json",
      "set-cookie": `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/intervju; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`,
    },
  });
}
