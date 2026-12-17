import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSession } from "@/lib/auth";
import "./globals.css";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "CAS Auto",
    template: "%s · CAS Auto",
  },
  description:
    "New vehicles in stock in Miami, ready for export to Latin America and the Caribbean.",
};

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return <Shell email={session?.email ?? null}>{children}</Shell>;
}

function Shell({ email, children }: { email: string | null; children: React.ReactNode }) {
  return (
    <AuthProvider email={email}>
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </AuthProvider>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <Suspense fallback={<Shell email={null}>{children}</Shell>}>
          <AuthenticatedShell>{children}</AuthenticatedShell>
        </Suspense>
      </body>
    </html>
  );
}
