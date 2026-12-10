import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;
  const role = user?.role;

  if (!user) {
    return NextResponse.redirect(new URL("/authentication/login", req.url));
  }

  if (pathname.startsWith("/administrador") && role !== "admin" && !user.is_superuser) {
    return NextResponse.redirect(new URL("/authentication/login", req.url));
  }

  if (pathname.startsWith("/student") && role !== "students") {
    return NextResponse.redirect(new URL("/authentication/login", req.url));
  }

  if (pathname.startsWith("/tutor") && role !== "tutors") {
    return NextResponse.redirect(new URL("/authentication/login", req.url));
  }
});

export const config = {
  matcher: ["/administrador/:path*", "/student/:path*", "/tutor/:path*"],
};
