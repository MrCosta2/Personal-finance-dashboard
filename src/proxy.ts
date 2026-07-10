import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Next.js 16 renamed the middleware file to `proxy.ts`. It still runs the same
// edge middleware — here, Clerk's session handling plus our route protection.
//
// Everything under /dashboard requires an authenticated user. The landing page
// and the Clerk sign-in / sign-up routes stay public. Adding a new protected
// area later is a one-line change to this matcher.
const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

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
