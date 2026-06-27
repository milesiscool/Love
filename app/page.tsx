import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { JourneyExperience } from '@/components/journey-experience';
import { FloatingHearts } from '@/components/floating-hearts';
import { getNormalizedState } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { state } = await getNormalizedState();

  return (
    <>
      <FloatingHearts />
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:py-10">
        <header className="animate-fade-in-up flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-muted">Our Story</p>
            <h1 className="font-display text-3xl sm:text-4xl">Camryn + Miles Forever</h1>
            <p className="mt-1 text-sm text-muted">A cozy little corner of our journey, one second at a time.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card/75 px-4 py-2 text-sm text-muted shadow-[0_10px_24px_rgba(94,38,56,0.16)] transition hover:text-ink"
            >
              📷 Our Photos
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <JourneyExperience state={state} />
      </main>
    </>
  );
}
