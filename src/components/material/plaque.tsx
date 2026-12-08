import { forwardRef } from "react";
import type { PlaqueData } from "@/data/materials";
import { QrPaths } from "./qr";

/**
 * Plakett som SVG. Samma fil används som förhandsvisning och som underlag för produktion.
 * Måtten motsvarar 600 × 400 mm.
 */
export const Plaque = forwardRef<SVGSVGElement, { data: PlaqueData; origin: string }>(function Plaque({ data, origin }, ref) {
  const W = 600;
  const H = 400;
  const metal = "#d8c79c";
  const plate = "#1f3a2e";
  const lines: { text: string; size: number; weight: number; gap: number; serif?: boolean; color?: string }[] = [];
  const col = (names: string[], perLine: number) => {
    const out: string[] = [];
    for (let i = 0; i < names.length; i += perLine) out.push(names.slice(i, i + perLine).join("   ·   "));
    return out;
  };
  // Många partners: tätare rader så att texten inte når QR-koden i hörnet.
  const dense = data.main.length + Math.ceil(data.featured.length / 3) + Math.ceil(data.partners.length / 4) > 5;
  for (const n of data.main) lines.push({ text: n, size: 20, weight: 600, gap: 28 });
  for (const l of col(data.featured, 3)) lines.push({ text: l, size: 12.5, weight: 500, gap: dense ? 18 : 20 });
  for (const l of col(data.partners, 4)) lines.push({ text: l, size: 10, weight: 400, gap: dense ? 14 : 16, color: "#bfae84" });
  let y = dense ? 204 : 218;

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Plakett för ${data.project.name}`} className="h-auto w-full" fontFamily="Inter, sans-serif">
      <rect x="0" y="0" width={W} height={H} rx="14" fill={plate} />
      <rect x="14" y="14" width={W - 28} height={H - 28} rx="8" fill="none" stroke={metal} strokeWidth="1.5" />
      {[[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill={metal} opacity="0.7" />
      ))}
      <g fill={metal} textAnchor="middle">
        <text x={W / 2} y="72" fontSize="12" letterSpacing="4" fontWeight="600">AVTRYCK</text>
        <text x={W / 2} y="122" fontSize="26" fontFamily="Newsreader, Georgia, serif">{data.project.name}</text>
        <text x={W / 2} y="152" fontSize="12.5" fontFamily="Newsreader, Georgia, serif" fontStyle="italic">
          {`har möjliggjorts genom Avtryck ${data.year} med stöd från följande samhällspartners`}
        </text>
        <line x1={W / 2 - 40} x2={W / 2 + 40} y1="180" y2="180" stroke={metal} strokeWidth="1" />
        {lines.map((l, i) => {
          y += i === 0 ? 0 : l.gap;
          return (
            <text key={i} x={W / 2} y={y} fontSize={l.size} fontWeight={l.weight} fill={l.color ?? metal}>
              {l.text}
            </text>
          );
        })}
      </g>
      <g>
        <rect x={W - 104} y={H - 104} width="68" height="68" rx="4" fill={metal} />
        <QrPaths text={origin + data.publicPath} x={W - 100} y={H - 100} size={60} color={plate} />
        <text x={W - 116} y={H - 44} fontSize="9" fill={metal} textAnchor="end">Läs om projektet</text>
      </g>
      <text x="40" y={H - 44} fontSize="9" fill={metal}>
        {`${data.project.location.area}, ${data.project.location.municipality}`}
      </text>
    </svg>
  );
});
