"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Modal byggd på det inbyggda dialog-elementet: fokusfälla och Esc fungerar automatiskt. */
export function Dialog({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg bg-surface p-0 text-ink shadow-soft backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]",
        className,
      )}
    >
      {open && (
        <div className="flex flex-col gap-6 p-6 sm:p-8">
          <header className="flex items-start justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
            <button onClick={onClose} aria-label="Stäng" className="-m-1 rounded p-1 text-ink-muted hover:bg-sand-100">
              <X className="size-5" />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
