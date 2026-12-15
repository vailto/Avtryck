import { isAuthorized, unauthorized } from "@/server/interview/auth";
import { deleteInterview, getInterview, saveInterview, updateMeta } from "@/server/interview/store";

const noStore = { "cache-control": "no-store" };
const MAX_BODY = 1_000_000;

type Ctx = { params: Promise<{ id: string }> };

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

export async function GET(req: Request, { params }: Ctx) {
  if (!isAuthorized(req)) return unauthorized();
  const { id } = await params;
  const interview = getInterview(id);
  if (!interview) return Response.json({ error: "Intervjun finns inte" }, { status: 404, headers: noStore });
  return Response.json({ interview }, { headers: noStore });
}

/** Sparar svaren. Anropas automatiskt under intervjun. */
export async function PUT(req: Request, { params }: Ctx) {
  if (!isAuthorized(req)) return unauthorized();
  const { id } = await params;
  const body = await readJson(req);
  if (!body || typeof body.answers !== "object" || typeof body.baseRevision !== "number") {
    return Response.json({ error: "Ogiltig förfrågan" }, { status: 400, headers: noStore });
  }
  const result = saveInterview(id, {
    answers: body.answers,
    step: Number(body.step) || 0,
    status: body.status === "completed" ? "completed" : "in_progress",
    baseRevision: body.baseRevision,
  });
  if (!result.ok && result.reason === "not_found") return Response.json({ error: "Intervjun finns inte" }, { status: 404, headers: noStore });
  if (!result.ok) return Response.json({ error: "Intervjun har ändrats på en annan enhet", interview: result.interview }, { status: 409, headers: noStore });
  return Response.json({ interview: result.interview }, { headers: noStore });
}

/** Interna anteckningar och uppföljning. */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!isAuthorized(req)) return unauthorized();
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return Response.json({ error: "Ogiltig förfrågan" }, { status: 400, headers: noStore });
  const interview = updateMeta(id, {
    internalNotes: typeof body.internalNotes === "string" ? body.internalNotes : undefined,
    followUp: typeof body.followUp === "boolean" ? body.followUp : undefined,
  });
  if (!interview) return Response.json({ error: "Intervjun finns inte" }, { status: 404, headers: noStore });
  return Response.json({ interview }, { headers: noStore });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!isAuthorized(req)) return unauthorized();
  const { id } = await params;
  const ok = deleteInterview(id);
  return Response.json({ ok }, { status: ok ? 200 : 404, headers: noStore });
}
