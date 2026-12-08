import QRCode from "qrcode";

/** QR-kod som ren SVG, genererad synkront så att den kan användas i både vyer och exportfiler. */
export function qrModules(text: string): boolean[][] {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  return Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => Boolean(qr.modules.get(y, x))));
}

export function QrPaths({ text, x = 0, y = 0, size, color = "currentColor" }: { text: string; x?: number; y?: number; size: number; color?: string }) {
  const m = qrModules(text);
  const cell = size / m.length;
  let d = "";
  m.forEach((row, r) => row.forEach((on, c) => {
    if (on) d += `M${x + c * cell} ${y + r * cell}h${cell}v${cell}h-${cell}z`;
  }));
  return <path d={d} fill={color} shapeRendering="crispEdges" />;
}

export function Qr({ text, size = 96, className }: { text: string; size?: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className={className} role="img" aria-label="QR-kod till projektets offentliga sida">
      <QrPaths text={text} size={size} />
    </svg>
  );
}
