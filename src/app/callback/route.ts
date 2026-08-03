import { handleAuth } from "@workos-inc/authkit-nextjs";

// Matches NEXT_PUBLIC_WORKOS_REDIRECT_URI=http://localhost:3000/callback
export const GET = handleAuth({ returnPathname: "/dashboard/operations" });
