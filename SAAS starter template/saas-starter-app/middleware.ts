// middleware.ts
import {
  clerkMiddleware,
  createRouteMatcher,
} from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhook/register",
]);

export default clerkMiddleware((auth, req) => {
  // Require authentication on all routes except the ones matched above
  if (!isPublicRoute(req)) {
    auth().protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|.*\\..*).*)", // match all routes except static files
    "/(api|trpc)(.*)",        // match API and trpc routes
  ],
};
