import { Path, Svg } from "@react-pdf/renderer";
import { qrModules } from "../qr";

export function QrPdf({ text, size }: { text: string; size: number }) {
  const m = qrModules(text);
  const cell = size / m.length;
  let d = "";
  m.forEach((row, r) => row.forEach((on, c) => {
    if (on) d += `M${c * cell} ${r * cell}h${cell}v${cell}h-${cell}z`;
  }));
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Path d={d} fill="#1c1f1d" />
    </Svg>
  );
}
