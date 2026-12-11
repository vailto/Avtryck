import { Dumbbell, Leaf, Mountain, Shapes, Trees, Users, GraduationCap } from "lucide-react";
import type { CategoryId, ProjectImage } from "@/domain/types";
import { cn } from "@/lib/cn";

const toneClass: Record<ProjectImage["tone"], string> = {
  grass: "bg-[#c9d8c4] text-[#36583f]",
  sand: "bg-[#e7dcc7] text-[#7a6440]",
  stone: "bg-[#d3d5d1] text-[#4d5550]",
  water: "bg-[#c8d8dd] text-[#3c5d68]",
  forest: "bg-[#b9c8b3] text-[#2f4a35]",
};

const icon: Record<CategoryId, typeof Leaf> = {
  idrott: Dumbbell,
  lek: Shapes,
  natur: Mountain,
  gemenskap: Users,
  utbildning: GraduationCap,
  halsa: Trees,
  miljo: Leaf,
};

/** Märkning på bilder som visar en planerad, ännu inte genomförd anläggning. */
export function VisionBadge() {
  return (
    <span aria-hidden className="pointer-events-none absolute bottom-2 left-2 rounded-sm bg-black/55 px-1.5 py-0.5 text-[11px] font-medium text-white">
      Visionsbild
    </span>
  );
}

/**
 * Projektbild. Tills riktiga, licensierade foton finns ritas en lugn platshållare
 * i projektets färgton med bildbeskrivningen som alt-text.
 */
export function ProjectVisual({ image, categoryId, className }: { image: ProjectImage; categoryId: CategoryId; className?: string }) {
  if (image.src) {
    if (image.vision) {
      return (
        <div className={cn("relative overflow-hidden", className)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt} className="size-full object-cover" />
          <VisionBadge />
        </div>
      );
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image.src} alt={image.alt} className={cn("object-cover", className)} />;
  }
  const Icon = icon[categoryId];
  return (
    <div role="img" aria-label={image.alt} className={cn("relative flex items-center justify-center overflow-hidden", toneClass[image.tone], className)}>
      <svg aria-hidden className="absolute inset-0 h-full w-full opacity-[0.18]" preserveAspectRatio="none" viewBox="0 0 400 240">
        <path d="M0 170 C 80 140, 160 200, 240 160 S 360 120, 400 150 L400 240 L0 240Z" fill="currentColor" />
        <path d="M0 200 C 100 180, 200 230, 300 195 S 380 180, 400 190 L400 240 L0 240Z" fill="currentColor" />
      </svg>
      <Icon className="relative size-10 opacity-60" strokeWidth={1.25} />
    </div>
  );
}
