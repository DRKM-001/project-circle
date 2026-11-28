import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Circle — The Mirror",
  description:
    "Personality-first introductions. No photos, no swiping, no income in matching. The Mirror builds your profile by conversation, orb by orb.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-paper text-ink antialiased">
        <div className="mx-auto min-h-screen w-full max-w-md border-x border-neutral-200 bg-paper shadow-sm">
          <header className="sticky top-0 z-10 border-b border-neutral-200 bg-paper/95 px-5 py-4 backdrop-blur">
            <a href="/" className="flex items-baseline gap-2">
              <span className="font-serif text-xl font-bold tracking-tight">Project Circle</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                v0
              </span>
            </a>
            <p className="mt-0.5 text-xs text-neutral-500">No photos. No swiping. Matched on who you are.</p>
          </header>
          <main className="px-5 pb-16 pt-6">{children}</main>
          <footer className="border-t border-neutral-200 px-5 py-4 text-center text-[11px] leading-relaxed text-neutral-400">
            Project Circle v0 — prototype. Sample intros are fictional demo data.
            Matching uses only the five orbs. No income, no wealth, no photos.
          </footer>
        </div>
      </body>
    </html>
  );
}
