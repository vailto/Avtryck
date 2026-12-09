"use client";

import { Download } from "lucide-react";
import { forwardRef, useRef, type ReactNode, type Ref } from "react";
import { SymbolPaths } from "@/components/brand/symbol";
import { downloadSvg } from "@/components/material/pdf/download";
import { Button } from "@/components/ui/button";

/** Partnermärket i flera format. Samma SVG visas och laddas ner. */

const FOREST = "#1B5E3A";
const INK = "#2B2B2B";
const CREAM = "#F9F7F2";

/** Symbolen placerad i en ruta på 24 × 24 · s, centrerad. */
function Arcs({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  const k = (24 * s) / 114;
  return (
    <g transform={`translate(${x + (24 * s - 100 * k) / 2} ${y}) scale(${k})`}>
      <SymbolPaths color={color} />
    </g>
  );
}

type MarkProps = { dark?: boolean; year: string };

export const WebMark = forwardRef<SVGSVGElement, MarkProps>(function WebMark({ dark, year }, ref) {
  const fg = dark ? CREAM : FOREST;
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80" className="h-auto w-full" role="img" aria-label="Samhällspartner på Avtryck">
      <rect x="1" y="1" width="238" height="78" rx="8" fill={dark ? FOREST : "#ffffff"} stroke={fg} strokeWidth="1.5" />
      <Arcs x={16} y={14} s={1.4} color={fg} />
      <text x="56" y="40" fontFamily="Inter, Arial, sans-serif" fontSize="24" fontWeight="700" fill={dark ? CREAM : INK}>
        Avtryck
      </text>
      <text x="18" y="64" fontFamily="Inter, Arial, sans-serif" fontSize="10" letterSpacing="1.4" fill={fg}>
        {`SAMHÄLLSPARTNER ${year}`}
      </text>
    </svg>
  );
});

export const SignatureMark = forwardRef<SVGSVGElement, MarkProps>(function SignatureMark({ dark, year }, ref) {
  const fg = dark ? CREAM : FOREST;
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 36" className="h-auto w-full" role="img" aria-label="Samhällspartner på Avtryck">
      <rect width="320" height="36" rx="4" fill={dark ? FOREST : "#ffffff"} />
      <Arcs x={8} y={4} s={1.1} color={fg} />
      <text x="40" y="23" fontFamily="Inter, Arial, sans-serif" fontSize="12" fill={dark ? CREAM : INK}>
        <tspan fontWeight="600">Samhällspartner på Avtryck</tspan>
        <tspan fill={fg}>{`  ·  ${year}`}</tspan>
      </text>
    </svg>
  );
});

export const StickerMark = forwardRef<SVGSVGElement, MarkProps>(function StickerMark({ dark, year }, ref) {
  const fg = dark ? CREAM : FOREST;
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className="h-auto w-full" role="img" aria-label="Dekal: Samhällspartner på Avtryck">
      <circle cx="100" cy="100" r="98" fill={dark ? FOREST : CREAM} stroke={fg} strokeWidth="2" />
      <circle cx="100" cy="100" r="86" fill="none" stroke={fg} strokeWidth="0.8" />
      <defs>
        <path id="sticker-arc" d="M 30 100 A 70 70 0 0 1 170 100" />
      </defs>
      <text fontFamily="Inter, Arial, sans-serif" fontSize="11" letterSpacing="3" fill={fg}>
        <textPath href="#sticker-arc" startOffset="50%" textAnchor="middle">
          SAMHÄLLSPARTNER
        </textPath>
      </text>
      <Arcs x={76} y={68} s={2} color={fg} />
      <text x="100" y="134" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize="26" fontWeight="700" fill={dark ? CREAM : INK}>
        Avtryck
      </text>
      <text x="100" y="156" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize="11" letterSpacing="2" fill={fg}>
        {year}
      </text>
    </svg>
  );
});

function MarkTile({
  title,
  use,
  children,
  file,
  bg,
}: {
  title: string;
  use: string;
  children: (ref: Ref<SVGSVGElement>) => ReactNode;
  file: string;
  bg: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  return (
    <figure className="flex flex-col gap-3">
      <div className={`grid aspect-[4/3] place-items-center rounded-lg border border-line p-6 ${bg}`}>{children(ref)}</div>
      <figcaption className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-sm font-medium">{title}</span>
          <span className="text-xs text-ink-subtle">{use}</span>
        </span>
        <Button size="sm" variant="secondary" onClick={() => ref.current && downloadSvg(ref.current, file)}>
          <Download /> SVG
        </Button>
      </figcaption>
    </figure>
  );
}

export function PartnerMarks({ year }: { year: string }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <MarkTile title="Webbmärke, ljust" use="Hemsida och karriärsida" file="avtryck-partnermarke-ljust.svg" bg="bg-surface">
        {(ref) => (
          <div className="w-[78%]">
            <WebMark ref={ref} year={year} />
          </div>
        )}
      </MarkTile>
      <MarkTile title="Webbmärke, mörkt" use="Mörka sidfötter och presentationer" file="avtryck-partnermarke-morkt.svg" bg="bg-forest-900">
        {(ref) => (
          <div className="w-[78%]">
            <WebMark ref={ref} year={year} dark />
          </div>
        )}
      </MarkTile>
      <MarkTile title="E-postsignatur" use="Under namnet i medarbetarnas mejl" file="avtryck-signatur.svg" bg="bg-sand-50">
        {(ref) => (
          <div className="flex w-[92%] flex-col gap-1.5 rounded-md bg-white p-4 text-[11px] text-ink-muted shadow-soft">
            <span className="font-semibold text-ink">Anna Andersson</span>
            <span>Marknadschef</span>
            <div className="mt-2 w-[85%]">
              <SignatureMark ref={ref} year={year} />
            </div>
          </div>
        )}
      </MarkTile>
      <MarkTile
        title="Dekal för skyltfönster"
        use="Entré, kontor och butik, 15 cm"
        file="avtryck-dekal.svg"
        bg="bg-[linear-gradient(135deg,#cfd8da,#e8eef0_55%,#c7d1d4)]"
      >
        {(ref) => (
          <div className="w-[48%] drop-shadow-[0_6px_10px_rgb(0_0_0/0.15)]">
            <StickerMark ref={ref} year={year} />
          </div>
        )}
      </MarkTile>
      <MarkTile title="Dekal, mörk" use="Ljusa glasytor och fordon" file="avtryck-dekal-mork.svg" bg="bg-sand-100">
        {(ref) => (
          <div className="w-[48%] drop-shadow-[0_6px_10px_rgb(0_0_0/0.15)]">
            <StickerMark ref={ref} year={year} dark />
          </div>
        )}
      </MarkTile>
    </div>
  );
}
