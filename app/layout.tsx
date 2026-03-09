import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Research Topic Discovery Prototype",
  description: "Compare raw browsing with guided keyword filtering",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="mx-auto max-w-6xl p-6">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-accent/30 pb-4">
            <h1 className="text-xl font-semibold text-accent">Research Topic Explorer</h1>
            <nav className="flex gap-4 text-sm">
              <Link className="font-medium text-accent hover:underline" href="/">
                Explore
              </Link>
              <Link className="font-medium text-accent hover:underline" href="/guided">
                Guided Explore
              </Link>
              <Link className="font-medium text-accent hover:underline" href="/results">
                Results
              </Link>
            </nav>
          </header>
          <p>Many people have not discovered the full potential of research topic exploration, many students struggle to find relevant information efficiently, many more struggle even to find a research topic. This prototype aims to address these challenges by providing a guided approach to exploring research topics, by cataloguing a wide range of topics, that hope to pique your interest for your upcoming projects.</p>
          <hr className="my-4 border-accent/30" />
          {children}
        </div>
      </body>
    </html>
  );
}
