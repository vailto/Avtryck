import { isAuthorized, unauthorized } from "@/server/interview/auth";
import { createInterview, listInterviews } from "@/server/interview/store";

const noStore = { "cache-control": "no-store" };

export async function GET(req: Request) {
  if (!isAuthorized(req)) return unauthorized();
  return Response.json({ interviews: listInterviews() }, { headers: noStore });
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) return unauthorized();
  let interviewer = "";
  try {
    const body = (await req.json()) as { interviewer?: unknown };
    if (typeof body.interviewer === "string") interviewer = body.interviewer;
  } catch {
    // Tom kropp är okej.
  }
  return Response.json({ interview: createInterview(interviewer) }, { status: 201, headers: noStore });
}
