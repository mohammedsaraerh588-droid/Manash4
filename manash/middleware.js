import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { ROLES } from "@/lib/auth";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    
    if (path.startsWith("/admin") && token?.role !== ROLES.ADMIN) {
      return NextResponse.redirect(new URL("/dashboard?error=unauthorized", req.url));
    }
    
    if (path.startsWith("/dashboard/instructor") && 
        token?.role !== ROLES.INSTRUCTOR && 
        token?.role !== ROLES.ADMIN) {
      return NextResponse.redirect(new URL("/dashboard?error=unauthorized", req.url));
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        const path = req.nextUrl.pathname;
        
        if (!token) {
          if (path.startsWith("/dashboard") || 
              path.startsWith("/admin") || 
              path.startsWith("/courses/") && path.includes("/learn")) {
            return false;
          }
          return true;
        }

        if (path.startsWith("/admin")) {
          return token.role === ROLES.ADMIN;
        }
        
        if (path.startsWith("/dashboard/instructor")) {
          return token.role === ROLES.INSTRUCTOR || token.role === ROLES.ADMIN;
        }

        if (path.startsWith("/dashboard")) {
          return !!token;
        }
        
        if (path.startsWith("/courses/") && path.includes("/learn")) {
          return !!token;
        }
        
        return true; 
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/courses/:path*/learn/:path*",
  ]
};
