import { Logo } from "@/components/brand/logo";
import { SymbolPaths } from "@/components/brand/symbol";
import { Qr } from "@/components/material/qr";
import { CERTIFICATE_ID, CERTIFIED_AT, certLevelName, company, NEXT_FOLLOW_UP } from "@/data/impact-report";
import type { CertLevel } from "@/domain/impact-metrics";
import { formatPercent, formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

export interface CertificateProps {
  level: CertLevel;
  projectName: string;
  organizationName: string;
  location: string;
  amountOre: number;
  share: number;
  goals: number[];
  verifyUrl: string;
  className?: string;
}

/** Rosett med nivån. Ritad i varumärkets guld och gröna, utan stjärnor eller medaljer som antyder rang efter belopp. */
export function LevelSeal({ level, className }: { level: CertLevel; className?: string }) {
  const word = level === "partner" ? "PARTNER" : level === "certified" ? "CERTIFIED" : "VERIFIED IMPACT";
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={certLevelName[level]}>
      <circle cx="60" cy="60" r="57" fill="#0e3d29" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="#c9a64b" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="47" fill="none" stroke="#c9a64b" strokeWidth="0.5" strokeDasharray="1.5 2.5" />
      <g transform="translate(43 26) scale(0.34)">
        <SymbolPaths color="#ffffff" />
      </g>
      <text x="60" y="80" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700" letterSpacing="1.6" fontFamily="Inter Variable, sans-serif">
        AVTRYCK
      </text>
      <text x="60" y="92" textAnchor="middle" fill="#c9a64b" fontSize={word.length > 10 ? 6.2 : 7.4} fontWeight="700" letterSpacing="1.2" fontFamily="Inter Variable, sans-serif">
        {word}
      </text>
    </svg>
  );
}

/** Certifikatet i A4 liggande. Samma innehåll i receptionen, på webben och i PDF. */
export function ImpactCertificate(p: CertificateProps) {
  return (
    <div className={cn("@container relative aspect-[297/210] w-full bg-[#fbf9f4] p-[3%] text-ink", p.className)}>
      <div className="flex h-full flex-col border border-[#c9b98f] px-[5%] py-[4%]">
        <div className="flex items-start justify-between gap-4">
          <Logo className="h-[clamp(14px,4.4cqw,34px)]" />
          <span className="text-right text-[clamp(5px,1.5cqw,11px)] leading-tight text-ink-muted">
            Certifikat nr
            <span className="tabular block font-semibold text-ink">{CERTIFICATE_ID}</span>
          </span>
        </div>

        <div className="flex flex-1 items-center gap-[4%]">
          <LevelSeal level={p.level} className="w-[17%] shrink-0" />
          <div className="flex min-w-0 flex-col gap-[1.2cqw]">
            <span className="text-[clamp(5px,1.6cqw,12px)] font-semibold tracking-[0.18em] text-[#75642f] uppercase">{certLevelName[p.level]}</span>
            <span className="font-serif text-[clamp(12px,5.2cqw,40px)] leading-[1.05]">{company.name}</span>
            <p className="max-w-[95%] font-serif text-[clamp(6px,2.1cqw,16px)] leading-snug text-ink-muted italic">
              har med verifierad finansiering om {formatSek(p.amountOre)} ({formatPercent(p.share, 1)} av projektets finansiering) varit med och
              möjliggjort en kostnadsfri plan för spontanidrott, öppen för alla, tillsammans med {p.organizationName} och de boende.
            </p>
            <span className="mt-[0.6cqw] text-[clamp(7px,2.5cqw,19px)] font-semibold tracking-tight">{p.projectName}</span>
            <span className="text-[clamp(5px,1.6cqw,12px)] text-ink-muted">{p.location}</span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-[3%] border-t border-[#e4dcc6] pt-[2%] text-[clamp(4.5px,1.35cqw,10px)] leading-snug text-ink-muted">
          <div className="flex flex-col gap-[0.6cqw]">
            <span className="flex items-center gap-[0.8cqw]">
              Bidrar till FN:s mål
              {p.goals.map((g) => (
                <span key={g} className="display-number grid size-[clamp(9px,2.8cqw,22px)] place-items-center rounded-[3px] bg-forest-800 text-[clamp(5px,1.4cqw,11px)] text-white">
                  {g}
                </span>
              ))}
            </span>
            <span>
              Utfärdat {formatDate(CERTIFIED_AT)} · Nästa uppföljning {formatDate(NEXT_FOLLOW_UP)} · Statusen omprövas årligen till 2030
            </span>
            <span className="max-w-[60cqw]">
              Avser företagets medverkan i detta projekt, inte företagets hållbarhetsarbete i stort. Avtrycks egen verifieringsmodell, inte en ackrediterad eller
              oberoende certifiering.
            </span>
          </div>
          <div className="flex shrink-0 items-end gap-[1.2cqw] text-right">
            <span className="hidden @md:block">
              Kontrollera
              <br />
              certifikatet
            </span>
            <Qr text={p.verifyUrl} size={96} className="size-[clamp(26px,9cqw,72px)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Certifikatet i ram, som det kan hänga i receptionen. */
export function FramedImpactCertificate(p: CertificateProps) {
  return (
    <div className="rounded-[2px] bg-[#2b2620] p-[2.5%] shadow-[0_18px_40px_rgb(28_31_29/0.25)]">
      <div className="bg-[#f3efe6] p-[4%]">
        <ImpactCertificate {...p} className="shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)]" />
      </div>
    </div>
  );
}

/**
 * Digitalt märke för hemsida, LinkedIn, e-postsignatur och presentationer. Märket nämner alltid projektet och året,
 * så att det inte kan läsas som ett omdöme om hela företaget, och det länkar alltid till verifieringssidan.
 */
export function CertBadgeSvg({
  level,
  project,
  year,
  verifyText,
  variant = "light",
  id,
}: {
  level: CertLevel;
  project: string;
  year: number;
  verifyText: string;
  variant?: "light" | "dark";
  id?: string;
}) {
  const dark = variant === "dark";
  const fg = dark ? "#ffffff" : "#0e3d29";
  const sub = dark ? "rgba(255,255,255,0.72)" : "#5c6b61";
  return (
    <svg id={id} viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`${certLevelName[level]}, ${project} ${year}`} className="h-auto w-full">
      <rect x="0.5" y="0.5" width="359" height="119" rx="12" fill={dark ? "#0e3d29" : "#ffffff"} stroke={dark ? "#0e3d29" : "#c9d2c8"} />
      <g transform="translate(14 14) scale(0.75)">
        <circle cx="60" cy="60" r="57" fill={dark ? "#ffffff" : "#0e3d29"} />
        <circle cx="60" cy="60" r="50" fill="none" stroke="#c9a64b" strokeWidth="1.6" />
        <g transform="translate(36 22) scale(0.48)">
          <SymbolPaths color={dark ? "#0e3d29" : "#ffffff"} />
        </g>
      </g>
      <text x="118" y="38" fill={fg} fontSize="15" fontWeight="700" letterSpacing="1.5" fontFamily="Inter Variable, Inter, sans-serif">
        AVTRYCK {level === "partner" ? "PARTNER" : level === "certified" ? "CERTIFIED" : "VERIFIED IMPACT"}
      </text>
      <text x="118" y="60" fill={fg} fontSize="13" fontWeight="600" fontFamily="Inter Variable, Inter, sans-serif">
        {project} · {year}
      </text>
      <text x="118" y="80" fill={sub} fontSize="10.5" fontFamily="Inter Variable, Inter, sans-serif">
        Verifierad medverkan i ett samhällsprojekt
      </text>
      <text x="118" y="99" fill="#c9a64b" fontSize="10.5" fontWeight="600" fontFamily="Inter Variable, Inter, sans-serif">
        {verifyText}
      </text>
    </svg>
  );
}
