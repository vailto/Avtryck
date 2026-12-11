"use client";

import type { CertificateData, ReportData } from "@/data/materials";
import type { AnnualReportData } from "./annual-report-pdf";

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** PDF-motorn laddas först när någon laddar ner, så att sidorna förblir lätta. */
export async function downloadCertificatePdf(data: CertificateData, origin: string) {
  const [{ pdf }, { CertificatePdf }, { registerPdfFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./certificate-pdf"),
    import("./fonts"),
  ]);
  registerPdfFonts(origin);
  const blob = await pdf(<CertificatePdf data={data} origin={origin} />).toBlob();
  save(blob, `diplom-${data.project.slug}-${data.id}.pdf`);
}

export async function downloadReportPdf(data: ReportData, origin: string) {
  const [{ pdf }, { ReportPdf }, { registerPdfFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./report-pdf"),
    import("./fonts"),
  ]);
  registerPdfFonts(origin);
  const blob = await pdf(<ReportPdf data={data} origin={origin} />).toBlob();
  save(blob, `impact-report-${data.project.slug}.pdf`);
}

export function downloadSvg(svg: SVGSVGElement, filename: string) {
  const text = new XMLSerializer().serializeToString(svg);
  save(new Blob([text], { type: "image/svg+xml" }), filename);
}

export async function downloadAnnualReportPdf(data: AnnualReportData, origin: string, profilePath: string) {
  const [{ pdf }, { AnnualReportPdf }, { registerPdfFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./annual-report-pdf"),
    import("./fonts"),
  ]);
  registerPdfFonts(origin);
  const blob = await pdf(<AnnualReportPdf data={data} origin={origin} profilePath={profilePath} />).toBlob();
  save(blob, `impact-report-${data.year}-${data.company.id}.pdf`);
}

export function downloadText(text: string, filename: string) {
  save(new Blob([text], { type: "text/plain;charset=utf-8" }), filename);
}
