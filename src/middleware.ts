import { NextResponse, type NextRequest } from "next/server";

/**
 * UX-level guard only: redirects to /login when the `role` cookie is missing or wrong for the area.
 * The backend remains the authority on every request (httpOnly session cookie + server-side RBAC).
 */
const AREAS: Record<string, string[]> = {
  "/passenger": ["passenger"],
  "/sacco": ["sacco_admin"],
  "/admin": ["super_admin"],
  "/staff": ["driver", "conductor"],
};
export function middleware(req: NextRequest) {
  const area = Object.keys(AREAS).find((a) => req.nextUrl.pathname.startsWith(a));
  if (!area) return NextResponse.next();
  const role = req.cookies.get("role")?.value;
  if (role && AREAS[area].includes(role)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/passenger/:path*", "/sacco/:path*", "/admin/:path*", "/staff/:path*"] };
