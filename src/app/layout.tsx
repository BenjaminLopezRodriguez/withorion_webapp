import "@/styles/globals.css";

import { type Metadata } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TRPCReactProvider } from "@/trpc/react";

export const metadata: Metadata = {
  title: {
    default: "Orion — get a partner on demand",
    template: "%s · Orion",
  },
  description:
    "Orion helps business owners understand operations, build trusted relationships with qualified operators, and prepare the business to keep running when they cannot.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

/**
 * Editorial serif, used ONLY for selective landing-page and first-run moments —
 * never for operational interfaces, forms, tables or dense workflows.
 *
 * Atlas Labs (atlaslabs.id) pairs Libre Baskerville with Geist and uses the
 * serif exactly twice on the whole page. Orion copies the restraint, not the
 * face: Source Serif 4 reads as institutional rather than fashionable, which
 * suits a product an attorney or insurer may be evaluating.
 */
const serif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-orion-serif",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: next-themes writes the resolved theme onto
    // <html> before paint, so the server and client class lists differ by
    // design. It suppresses the warning on this element only.
    <html
      lang="en"
      className={`${geist.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-svh">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TRPCReactProvider>{children}</TRPCReactProvider>
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
