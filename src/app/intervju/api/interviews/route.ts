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
  let form = false;
  let companyName = "";
  try {
    const body = (await req.json()) as { interviewer?: unknown; form?: unknown; companyName?: unknown };
    if (typeof body.interviewer === "string") interviewer = body.interviewer;
    form = body.form === true;
    if (typeof body.companyName === "string") companyName = body.companyName.trim();
  } catch {
    // Tom kropp är okej.
  }
  return Response.json({ interview: createInterview(interviewer, { form, companyName }) }, { status: 201, headers: noStore });
}
