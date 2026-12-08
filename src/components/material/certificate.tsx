import { Logo } from "@/components/brand/logo";
import { TierMark } from "@/components/ui/tier-mark";
import type { CertificateData } from "@/data/materials";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Qr } from "./qr";

/** Projektdiplom i A4-liggande format. Samma innehåll som PDF-versionen. */
export function Certificate({ data, origin, className }: { data: CertificateData; origin: string; className?: string }) {
  return (
    <div className={cn("@container relative aspect-[297/210] w-full bg-[#fbf9f4] p-[3.5%] text-ink", className)}>
      <div className="flex h-full flex-col border border-[#c9b98f] p-[5%]">
        <div className="flex items-start justify-between">
          <Logo className="origin-top-left scale-[0.6] @md:scale-90" />
          <span className="font-serif text-[clamp(6px,2.2cqw,13px)] tracking-[0.2em] text-[#8a7647] uppercase">Projektdiplom</span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-[3%] text-center">
          <span className="text-[clamp(6px,2cqw,12px)] tracking-[0.18em] text-ink-muted uppercase">Detta diplom tilldelas</span>
          <span className="font-serif text-[clamp(14px,6.4cqw,44px)] leading-tight">{data.company.name}</span>
          <p className="max-w-[78%] @max-xs:line-clamp-2 font-serif text-[clamp(7px,2.6cqw,17px)] leading-snug text-ink-muted italic">{data.text}</p>
          <span className="mt-[2%] text-[clamp(8px,3cqw,19px)] font-semibold tracking-tight">{data.project.name}</span>
          <span className="text-[clamp(6px,2cqw,12px)] text-ink-muted">
            {data.location} · Färdigställt {formatDate(data.completedAt)}
          </span>
        </div>
        <div className="flex items-end justify-between gap-4 text-[clamp(5px,1.8cqw,11px)] text-ink-muted">
          <div className="flex flex-col gap-1">
            <TierMark tone={data.tier.tone} name={data.tier.name} className="text-[clamp(6px,2cqw,12px)]" />
            <span className="@max-xs:hidden">I samarbete med {data.organization.name}</span>
          </div>
          <div className="flex items-end gap-3 text-right">
            <div className="flex flex-col">
              <span className="@max-xs:hidden">Certifikat</span>
              <span className="tabular font-medium text-ink">{data.id}</span>
            </div>
            <Qr text={origin + data.publicPath} size={64} className="size-[clamp(28px,11cqw,72px)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Det fysiska diplomet i ram, som förhandsvisning av Gold-nivåns tryckta diplom. */
export function FramedCertificate(props: { data: CertificateData; origin: string }) {
  return (
    <div className="rounded-[2px] bg-[#2b2620] p-[3%] shadow-[0_18px_40px_rgb(28_31_29/0.25)]">
      <div className="bg-[#f3efe6] p-[5%]">
        <Certificate {...props} className="shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)]" />
      </div>
    </div>
  );
}
