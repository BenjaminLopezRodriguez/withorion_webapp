import { authkitMiddleware } from "@workos-inc/authkit-nextjs";
import { NextResponse } from "next/server";

/**
 * Protects /dashboard with WorkOS AuthKit when WORKOS_* env vars are present.
 * Without them the app runs in unauthenticated demo mode and requests pass
 * through, so the MVP is clickable with no setup.
 */
const authEnabled =
  Boolean(process.env.WORKOS_API_KEY) &&
  Boolean(process.env.WORKOS_CLIENT_ID) &&
  Boolean(process.env.WORKOS_COOKIE_PASSWORD);

export default authEnabled
  ? authkitMiddleware({
      middlewareAuth: { enabled: true, unauthenticatedPaths: ["/"] },
    })
  : () => NextResponse.next();

export const config = {
  matcher: ["/dashboard/:path*", "/callback"],
};
