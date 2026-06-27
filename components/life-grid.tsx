'use client';

import { useMemo } from 'react';

type Props = {
  /** The date the relationship clock counts from (anniversary start, or met date). */
  anchorIso: string | null;
};

type CellState = 'past' | 'current' | 'future';

// One tiny box per week. ~9.2 years of weeks, matching the keepsake grid density.
const TOTAL_WEEKS = 30 * 16;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function LifeGrid({ anchorIso }: Props) {
  const { cells, weeksShared } = useMemo(() => {
    const anchor = anchorIso ? new Date(anchorIso).getTime() : Number.NaN;
    const now = Date.now();

    let shared = 0;
    const grid = Array.from({ length: TOTAL_WEEKS }, (_, index): CellState => {
      if (Number.isNaN(anchor)) {
        return 'future';
      }
      const start = anchor + index * WEEK_MS;
      const end = start + WEEK_MS;
      if (now >= end) {
        shared += 1;
        return 'past';
      }
      if (now >= start && now < end) {
        return 'current';
      }
      return 'future';
    });

    return { cells: grid, weeksShared: shared };
  }, [anchorIso]);

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card/58 p-6 shadow-[0_24px_48px_rgba(90,38,38,0.16)] backdrop-blur-xl">
      <header className="mb-4">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">Little Moments</p>
        <h2 className="font-display mt-2 text-3xl">Tiny Box Keepsake</h2>
        <p className="mt-2 text-sm text-muted">
          One tiny box for every week. The filled ones are weeks we&rsquo;ve already shared&nbsp;&mdash;{' '}
          <span className="font-medium text-ink">{weeksShared}</span> and counting.
        </p>
      </header>

      <div
        className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1 rounded-2xl border border-border/80 bg-paper/60 p-3 shadow-[inset_0_3px_12px_rgba(255,255,255,0.28)] sm:grid-cols-[repeat(24,minmax(0,1fr))]"
        aria-label={`Weekly keepsake grid: ${weeksShared} weeks shared so far`}
      >
        {cells.map((cellState, index) => (
          <span
            key={index}
            className={[
              'aspect-square rounded-[4px] border',
              cellState === 'past'
                ? 'border-accent bg-accent shadow-[inset_0_1px_2px_rgba(255,255,255,0.3)]'
                : '',
              cellState === 'current'
                ? 'relative z-10 border-ink bg-ink shadow-[0_0_0_2px_rgba(245,155,176,0.7)]'
                : '',
              cellState === 'future' ? 'border-border bg-transparent' : ''
            ].join(' ')}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] border border-accent bg-accent" /> Weeks shared
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] border border-ink bg-ink" /> This week
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] border border-border bg-transparent" /> Still ahead
        </span>
      </div>
    </section>
  );
}
