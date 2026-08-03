import "server-only";

import { env } from "@/env";
import { currentUser } from "@/lib/mock-data";
import type { User } from "@/lib/types";

/**
 * WorkOS AuthKit is optional in the MVP. With no WorkOS credentials the app
 * runs in demo mode and serves the seeded owner, so `pnpm dev` works with zero
 * setup. Set WORKOS_* env vars to turn on real authentication.
 */
export const authEnabled =
  Boolean(env.WORKOS_API_KEY) &&
  Boolean(env.WORKOS_CLIENT_ID) &&
  Boolean(env.WORKOS_COOKIE_PASSWORD);

export async function getSessionUser(): Promise<User> {
  if (!authEnabled) return currentUser;

  const { withAuth } = await import("@workos-inc/authkit-nextjs");
  const { user } = await withAuth();
  if (!user) return currentUser;

  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;

  return {
    id: user.id,
    name,
    email: user.email,
    avatarUrl: user.profilePictureUrl ?? null,
    role: "owner",
  };
}
