# Love Timeline

Private, minimalist relationship tracker with a forever counter. Built as a Next.js PWA for iOS home-screen use, hosted on Vercel.

## Stack

- Next.js (App Router, TypeScript, Tailwind)
- State stored in version control (`lib/relationship-config.ts`) — no database
- Cookie-based encrypted viewer/admin sessions
- PWA manifest + service worker

> **Note:** This app used to use Supabase Postgres. It was deprecated and removed
> on 2026-06-26 — the state is a single value that changes once, so it now lives in
> the repo instead. See [`db/ARCHIVE.md`](db/ARCHIVE.md) for the original data and
> the migration notes.

## Local setup

1. Create a `.env` file with the env vars listed below.
2. Set the relationship state in `lib/relationship-config.ts`.
3. Update `lib/milestones.ts` with your milestones.
4. Install and run:

```bash
npm install
npm run dev
```

## Required env vars

- `VIEWER_PASSWORD`
- `VIEWER_COOKIE_SECRET`
- `ADMIN_PASSWORD`
- `ADMIN_COOKIE_SECRET`
- `BLOB_READ_WRITE_TOKEN` (photo gallery; set automatically when a Vercel Blob store is connected)

## Routes

- `GET /` viewer timeline (password protected)
- `GET /gallery` photo gallery (Vercel Blob)
- `GET /admin` admin dashboard (separate admin login)
- `POST /api/admin/decision` **locked** — state is set in `lib/relationship-config.ts` and redeployed, not from a live button
- `GET /api/state` normalized state + milestones

## Changing the relationship state

Edit [`lib/relationship-config.ts`](lib/relationship-config.ts) and push to `main`;
Vercel redeploys automatically. Every change is a visible commit in git history —
that is the backup.

Setting `ended_at_utc` stops the clock and the weeks grid at that moment.

## Deployment

See [`docs/deployment.md`](docs/deployment.md).
