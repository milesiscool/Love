import type { RelationshipState } from '@/lib/types';

/**
 * Canonical relationship state — the single source of truth.
 *
 * This used to live in a Supabase Postgres table (`relationship_state`). On
 * 2026-06-26 the database was decommissioned and the state was committed to the
 * repo instead, so it can never be lost, paused, or changed by accident — every
 * change is now a visible commit in git history.
 *
 * The values below were read live from Supabase before it was removed:
 *
 *   ┌──────────────────────┬───────────────────────────────┐
 *   │ status               │ YES                           │
 *   │ met_at_utc (ORIGINAL)│ 2026-02-26T20:45:00.000Z      │
 *   │ decided_at_utc       │ 2026-02-26T20:45:00.000Z      │
 *   │ anniversary_start_utc│ 2026-02-26T20:45:00.000Z      │
 *   │ last DB update       │ 2026-05-20T17:51:06.070Z      │
 *   └──────────────────────┴───────────────────────────────┘
 *
 * To change the relationship state, edit the values here and redeploy. This is
 * intentionally a manual, version-controlled edit — there is no live admin write.
 */
export const relationshipState: RelationshipState = {
  id: 1,
  status: 'YES',
  met_at_utc: '2026-02-26T20:45:00.000Z',
  decided_at_utc: '2026-02-26T20:45:00.000Z',
  anniversary_start_utc: '2026-02-26T20:45:00.000Z',
  updated_at_utc: '2026-12-09T00:00:00.000Z',
  // Ended Nov 10, 2026 at 10:00 PM Eastern (EST). The clock is frozen here.
  ended_at_utc: '2026-11-11T03:00:00.000Z'
};
