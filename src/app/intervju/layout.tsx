import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Företagsintervjuer", template: "%s · Intervjuer · Avtryck" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f9f7f2" };

/** Intern del för kundvalidering. Lösenordsskyddad i src/proxy.ts och utan demons meny och guide. */
export default function InterviewLayout({ children }: LayoutProps<"/intervju">) {
  return <div className="min-h-dvh bg-canvas">{children}</div>;
}
