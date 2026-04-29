import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Research Topic Studio",
  description: "Explore and compare raw browsing versus guided recommendation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} antialiased`}
      >
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <header className="glass-panel mb-8 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6 fade-up">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-slate-500">
                IT219 Prototype
              </p>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Research Topic Studio
              </h1>
            </div>
            <nav className="flex flex-wrap gap-2 text-sm">
              <Link
                className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 hover:border-accent hover:text-accent"
                href="/"
              >
                Explore
              </Link>
              <Link
                className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 hover:border-accent hover:text-accent"
                href="/guided"
              >
                Guided Explore
              </Link>
              <Link
                className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 hover:border-accent hover:text-accent"
                href="/results"
              >
                Results
              </Link>
            </nav>
          </header>

          <section className="glass-panel mb-8 p-5 fade-up-delay-1">
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
              Discover your next research direction faster. Compare how free-form
              browsing performs against an assistant-guided flow, then review your
              outcomes in a clean dashboard.
            </p>
          </section>

          {children}
        </div>
      </body>
    </html>
  );
}
