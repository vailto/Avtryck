import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/server/interview/auth";

/**
 * Lösenordsskyddet för den interna intervjudelen. Rör inte resten av webbplatsen.
 * Varje API-anrop kontrollerar dessutom inloggningen själv.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/intervju/logga-in" || pathname.startsWith("/intervju/api/login")) return NextResponse.next();
  // Formulär som skickats som länk: öppna utan lösenord, men skyddade av nyckeln i länken.
  if (pathname.startsWith("/intervju/formular/") || pathname.startsWith("/intervju/api/formular/")) {
    const res = NextResponse.next();
    res.headers.set("x-robots-tag", "noindex, nofollow");
    res.headers.set("referrer-policy", "no-referrer");
    return res;
  }
  if (verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value)) {
    const res = NextResponse.next();
    res.headers.set("x-robots-tag", "noindex, nofollow");
    return res;
  }
  if (pathname.startsWith("/intervju/api/")) {
    return NextResponse.json({ error: "Inte inloggad" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/intervju/logga-in";
  url.search = pathname === "/intervju" ? "" : `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/intervju", "/intervju/:path*"],
};
