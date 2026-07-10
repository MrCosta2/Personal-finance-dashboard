import { clerkMiddleware } from "@clerk/nextjs/server";

// Next.js 16 renamed the middleware file to `proxy.ts`. `clerkMiddleware()`
// attaches the Clerk session to every request so `auth()` works downstream.
//
// Route protection is intentionally NOT done here. Clerk now recommends
// resource-based checks — each page/layout that reads protected data calls
// `getCurrentUser()` (see src/server/auth.ts), which redirects when there is no
// session. Path-based matching can drift from how Next.js actually routes.
export default clerkMiddleware();

export const config = {
  matcher: [
    // Run on all routes except Next.js internals and static files, unless they
    // appear in a search param.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for Clerk's auto-proxy path.
    "/__clerk/:path*",
    // Always run on API routes.
    "/(api|trpc)(.*)",
  ],
};
