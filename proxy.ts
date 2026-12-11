import { NextResponse, type NextRequest } from "next/server";

const ADMIN_ACCESS_COOKIE = "soju_admin_access";
const ADMIN_REFRESH_COOKIE = "soju_admin_refresh";
const CUSTOMER_ACCESS_COOKIE = "soju_customer_access";
const CUSTOMER_REFRESH_COOKIE = "soju_customer_refresh";

/**
 * Lapisan gerbang awal optimistik (Next.js 16 proxy.ts).
 * Memeriksa keberadaan HttpOnly session cookie sebelum merender halaman terproteksi,
 * sedangkan verifikasi tanda tangan JWT, peran RBAC, dan ABAC tetap ditegakkan di DAL Backend.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/dashboard-customer")) {
    const hasCustomerSession =
      Boolean(request.cookies.get(CUSTOMER_ACCESS_COOKIE)?.value) ||
      Boolean(request.cookies.get(CUSTOMER_REFRESH_COOKIE)?.value);

    if (!hasCustomerSession) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const hasAdminSession =
      Boolean(request.cookies.get(ADMIN_ACCESS_COOKIE)?.value) ||
      Boolean(request.cookies.get(ADMIN_REFRESH_COOKIE)?.value);

    if (!hasAdminSession) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/dashboard-customer", "/dashboard-customer/:path*"],
};
