"use client";

import type { CertificateData, ReportData } from "@/data/materials";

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
  save(blob, `slutrapport-${data.project.slug}.pdf`);
}

export function downloadSvg(svg: SVGSVGElement, filename: string) {
  const text = new XMLSerializer().serializeToString(svg);
  save(new Blob([text], { type: "image/svg+xml" }), filename);
}
