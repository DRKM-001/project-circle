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
            lists (intros, circle) scroll inside their own container instead. */}
        <div className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden border-x border-line bg-night shadow-sm">
          <header className="shrink-0 px-6 pt-4">
            <div className="flex items-baseline justify-between gap-3">
              <a href="/" className="flex items-baseline gap-1.5">
                <span className="font-serif text-lg font-bold tracking-tight text-cream">Project Circle</span>
                <span className="text-[11px] font-medium text-sand/70">v0</span>
              </a>
              <nav className="flex items-center gap-4">
                <a href="/my-story" className="text-xs text-sand hover:text-cream">
                  My Story
                </a>
                <a href="/circle" className="text-xs text-sand hover:text-cream">
                  Circle
                </a>
                <a href="/foundations" className="text-xs text-sand hover:text-cream">
                  Foundations
                </a>
              </nav>
            </div>
          </header>
          <main className="min-h-0 flex-1 overflow-hidden px-6 py-5">{children}</main>
          <footer className="shrink-0 px-6 pb-3 text-center text-[10px] text-sand/50">
            Project Circle — prototype
          </footer>
        </div>
      </body>
    </html>
  );
}
