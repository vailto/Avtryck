"use client";

import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useDemo, type Persona } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";

/** Visar innehållet bara för rätt roll, annars ett erbjudande att byta roll i demon. */
export function RequirePersona({
  role,
  fallback,
  title,
  children,
}: {
  role: Persona["role"];
  fallback: Persona;
  title: string;
  children: ReactNode;
}) {
  const { hydrated, persona, dataset } = useDemoData();
  const setPersona = useDemo((s) => s.setPersona);
  if (!hydrated) return <div className="min-h-screen" />;
  if (persona.role === role) return <>{children}</>;
  const name =
    fallback.role === "company"
      ? dataset.companies.find((c) => c.id === fallback.companyId)?.name
      : fallback.role === "initiator"
        ? dataset.organizations.find((o) => o.id === fallback.organizationId)?.name
        : "administratör";
  return (
    <Container className="py-20">
      <EmptyState title={title} action={<Button onClick={() => setPersona(fallback)}>Visa som {name}</Button>}>
        Sidan hör till en annan roll än den du utforskar som just nu.
      </EmptyState>
    </Container>
  );
}
