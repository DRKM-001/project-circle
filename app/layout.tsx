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
      <body className="bg-night text-cream antialiased">
        {/* One screen, no page scroll on the fundamental pages: the shell
            is exactly one viewport tall and clips overflow. Pages that are
            lists (intros) scroll inside their own container instead. */}
        <div className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden border-x border-line bg-night shadow-sm">
          <header className="shrink-0 border-b border-line bg-night/95 px-5 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <a href="/" className="flex items-baseline gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-cream">Project Circle</span>
                <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-semibold text-ember ring-1 ring-line">
                  v0
                </span>
              </a>
              <span className="flex items-center gap-3">
                <a href="/my-story" className="text-xs font-semibold text-ember underline-offset-2 hover:underline">
                  My Story
                </a>
                <a href="/circle" className="text-xs font-semibold text-ember underline-offset-2 hover:underline">
                  Circle
                </a>
                <a href="/foundations" className="text-xs font-semibold text-ember underline-offset-2 hover:underline">
                  Foundations
                </a>
              </span>
            </div>
            <p className="mt-0.5 text-xs text-sand">No photos. No swiping. Matched on who you are.</p>
          </header>
          <main className="min-h-0 flex-1 overflow-hidden px-5 py-4">{children}</main>
          <footer className="shrink-0 border-t border-line px-5 py-2 text-center text-[10px] leading-relaxed text-sand/70">
            Project Circle v0 — prototype. Sample intros are fictional demo data.
          </footer>
        </div>
      </body>
    </html>
  );
}
