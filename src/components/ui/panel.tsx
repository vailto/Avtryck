import { cn } from "@/lib/cn";

/** Vit ruta med rubrik, används i portaler och adminvyer. */
export function Panel({
  title,
  children,
  className,
  action,
  tour,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
  /** Namn som guiden kan peka ut. */
  tour?: string;
}) {
  return (
    <section data-tour={tour} className={cn("flex flex-col gap-5 rounded-lg border border-line bg-surface p-6", className)}>
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
