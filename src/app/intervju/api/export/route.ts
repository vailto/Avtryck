import { exportFileName, exportSheets } from "@/domain/interview/export";
import { buildXlsx } from "@/lib/xlsx";
import { isAuthorized, unauthorized } from "@/server/interview/auth";
import { getInterview, listInterviews } from "@/server/interview/store";

/** Excel-export av en intervju (?id=...) eller samtliga (valfritt ?ids=a,b,c för ett urval). */
export async function GET(req: Request) {
  if (!isAuthorized(req)) return unauthorized();
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  const ids = url.searchParams.get("ids")?.split(",").filter(Boolean);
  let records = id ? [getInterview(id)].filter((r) => r !== null) : listInterviews();
  if (ids?.length) records = records.filter((r) => ids.includes(r.id));
  if (id && records.length === 0) return Response.json({ error: "Intervjun finns inte" }, { status: 404 });
  records.sort((a, b) => (a.answers.company.date || "").localeCompare(b.answers.company.date || "") || a.createdAt.localeCompare(b.createdAt));
  const file = buildXlsx(exportSheets(records));
  const name = exportFileName(records, new Date().toISOString().slice(0, 10));
  return new Response(file as unknown as BodyInit, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
    },
  });
}
