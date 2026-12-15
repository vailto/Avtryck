import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/newsreader";
import "./globals.css";
import { features } from "@/config/features";
import { DemoPanel } from "@/components/demo/demo-panel";
import { FlowBar } from "@/components/flow/flow-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PublicOnly } from "@/components/layout/public-only";

export const metadata: Metadata = {
  title: { default: "Avtryck – Gör skillnad. Lämna avtryck.", template: "%s · Avtryck" },
  description: "Avtryck gör det enkelt för företag att finansiera konkreta samhällsprojekt och visa vad de har möjliggjort.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sv" className="h-full">
      <body className="flex min-h-full flex-col">
        <PublicOnly>
          <SiteHeader />
        </PublicOnly>
        <main className="flex-1">{children}</main>
        <PublicOnly>
          <SiteFooter />
          <FlowBar />
          {features.guide && <DemoPanel />}
        </PublicOnly>
      </body>
    </html>
  );
}
