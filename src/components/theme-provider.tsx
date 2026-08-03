"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * next-themes is a client component; the root layout is a server component, so
 * it needs this boundary. It writes `class="dark"` onto <html> before paint,
 * which is what the `.dark` token block in globals.css keys off.
 */
export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
