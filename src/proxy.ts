import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function proxy(req) {
    const url = req.nextUrl.clone();

    // Si intenta entrar a admin y no es admin/superadmin, redirigir a fallback.
    const rol = req.nextauth.token?.rol as string | undefined;

    if (url.pathname.startsWith("/admin")) {
      if (rol !== "admin" && rol !== "superadmin") {
        url.pathname = "/login";
        return NextResponse.redirect(url);
      }
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: "/login",
    },
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};
