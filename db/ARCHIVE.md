# Database archive

**The database was deprecated and removed on 2026-06-26.**

This app used to keep its state in a **Supabase Postgres** database. It was a single
row that changed only once, so a hosted database was overkill — and Supabase kept
nagging to upgrade and pausing the free project after inactivity, which took the
live site down. The state now lives in version control at
[`lib/relationship-config.ts`](../lib/relationship-config.ts), so it can never be
lost, paused, or changed by accident, and the site is always live.

## Original values (preserved for safekeeping)

Read live from the Supabase `relationship_state` table on 2026-06-26, just before
the database was removed:

| field | value |
| --- | --- |
| `status` | `YES` |
| `met_at_utc` **(the original date)** | `2026-02-26T20:45:00.000Z` |
| `decided_at_utc` | `2026-02-26T20:45:00.000Z` |
| `anniversary_start_utc` | `2026-02-26T20:45:00.000Z` |
| last DB update (`updated_at_utc`) | `2026-05-20T17:51:06.070Z` |

## What changed

- Removed `@supabase/supabase-js` and `lib/supabase.ts`.
- `lib/data.ts` now reads from `lib/relationship-config.ts` instead of Postgres.
- The admin "set decision" path is now **locked** — state is changed by editing
  `lib/relationship-config.ts` and redeploying, not from a live button.
- `db/schema.sql` is kept only as a historical record of the old structure.
- The `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` env vars are no longer needed.

## How to change the state now

Edit [`lib/relationship-config.ts`](../lib/relationship-config.ts) and redeploy.
Every change is a visible commit in git history — that is the backup.
