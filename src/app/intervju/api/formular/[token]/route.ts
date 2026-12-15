import { getInterviewByToken, publicForm, saveForm } from "@/server/interview/store";

/**
 * Formulär som skickas som länk. Kräver ingen inloggning; nyckeln i länken är behörigheten.
 * Svarar bara med formulärets svar och sparar bara svaren, aldrig interna fält.
 */

const noStore = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };
const MAX_BODY = 300_000;

type Ctx = { params: Promise<{ token: string }> };

const notFound = () => Response.json({ error: "Länken gäller inte längre" }, { status: 404, headers: noStore });

export async function GET(_req: Request, { params }: Ctx) {
  const { token } = await params;
  const r = getInterviewByToken(token);
  if (!r) return notFound();
  return Response.json({ interview: publicForm(r) }, { headers: noStore });
}

export async function PUT(req: Request, { params }: Ctx) {
  const { token } = await params;
  const text = await req.text();
  if (text.length > MAX_BODY) return Response.json({ error: "För stort" }, { status: 413, headers: noStore });
  let body: Record<string, unknown> | null = null;
  try {
    const v = JSON.parse(text);
    body = v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    body = null;
  }
  if (!body || typeof body.answers !== "object" || typeof body.baseRevision !== "number") {
    return Response.json({ error: "Ogiltig förfrågan" }, { status: 400, headers: noStore });
  }
  const result = saveForm(token, {
    answers: body.answers,
    step: Number(body.step) || 0,
    status: body.status === "completed" ? "completed" : "in_progress",
    baseRevision: body.baseRevision,
  });
  if (!result.ok && result.reason === "not_found") return notFound();
  if (!result.ok && result.reason === "submitted") return Response.json({ error: "Svaren är redan inskickade" }, { status: 423, headers: noStore });
  if (!result.ok) return Response.json({ error: "Formuläret har ändrats i en annan flik", interview: publicForm(result.interview) }, { status: 409, headers: noStore });
  return Response.json({ interview: publicForm(result.interview) }, { headers: noStore });
}
