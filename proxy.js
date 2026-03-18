import { NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/assessment", "/results", "/saved", "/careers"];

export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const isLoggedIn = request.cookies.get("mycareer_auth")?.value === "1";

  if (isLoggedIn) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/assessment/:path*", "/results/:path*", "/saved/:path*", "/careers/:path*"],
};
