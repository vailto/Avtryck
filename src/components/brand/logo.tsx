import { brand } from "@/brand/brand";
import { cn } from "@/lib/cn";

/**
 * Logotypen. Använder bildfilen i `brand.logoSrc` om den finns, annars ett tillfälligt ordmärke.
 * Byt profil i `src/brand/brand.ts`.
 */
export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  const src = inverted ? brand.logoSrcInverted || brand.logoSrc : brand.logoSrc;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={brand.name} className={cn("h-9 w-auto self-start object-contain object-left", className)} />;
  }
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className={cn("size-6", inverted ? "text-white" : "text-forest-800")}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <path d="M5 16a7 7 0 0 1 14 0" />
        <path d="M8 16a4 4 0 0 1 8 0" />
        <path d="M11 16a1 1 0 0 1 2 0" />
        <path d="M3 20h18" />
      </svg>
      <span className={cn("font-serif text-xl font-semibold tracking-tight", inverted ? "text-white" : "text-ink")}>{brand.name}</span>
    </span>
  );
}
