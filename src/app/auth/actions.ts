"use server";

import { redirect } from "next/navigation";

import { authEnabled } from "@/lib/auth";

/** Sign-out mutates session state, so it is a POST server action, never a GET route. */
export async function signOutAction() {
  if (!authEnabled) redirect("/");
  const { signOut } = await import("@workos-inc/authkit-nextjs");
  await signOut();
}
