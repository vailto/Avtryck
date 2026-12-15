import { SESSION_COOKIE } from "@/server/interview/auth";

export async function POST() {
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "content-type": "application/json", "set-cookie": `${SESSION_COOKIE}=; Path=/intervju; HttpOnly; SameSite=Lax; Max-Age=0` },
  });
}
