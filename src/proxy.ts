import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { isBot } from "@/lib/bots";

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Crawl trap guard: robots get the plain listing for their category, never a
  // filter combination. Cut here, before any rendering or database work.
  if (pathname === "/boutique") {
    const extra = [...searchParams.keys()].some((k) => k !== "categorie") || searchParams.getAll("categorie").length > 1;
    if (extra && isBot(request.headers.get("user-agent"))) {
      const url = new URL("/boutique", request.url);
      const categorie = searchParams.get("categorie");
      if (categorie) url.searchParams.set("categorie", categorie);
      return NextResponse.redirect(url, 301);
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      const url = new URL("/connexion", request.url);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
    if (session.role !== "MERCHANT") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (pathname.startsWith("/compte")) {
    if (!session) {
      const url = new URL("/connexion", request.url);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
  }

  if ((pathname === "/connexion" || pathname === "/inscription") && session) {
    return NextResponse.redirect(
      new URL(session.role === "MERCHANT" ? "/dashboard" : "/", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/boutique", "/dashboard/:path*", "/compte/:path*", "/connexion", "/inscription"],
};
