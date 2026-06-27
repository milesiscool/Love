# Love Timeline

Private, minimalist relationship tracker with a forever counter. Built as a Next.js PWA for iOS home-screen use, with Vercel primary hosting and Cloudflare Pages backup.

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

1. Copy `.env.example` to `.env`.
2. Fill in all required env values.
3. Set the relationship state in `lib/relationship-config.ts`.
4. Update `lib/milestones.ts` with your milestones.
5. Install and run:

```bash
npm install
npm run dev
```

## Required env vars

- `VIEWER_PASSWORD`
- `VIEWER_COOKIE_SECRET`
- `ADMIN_PASSWORD`
- `ADMIN_COOKIE_SECRET`
- `NEXT_PUBLIC_SITE_URL` (recommended for production)

## Routes

- `GET /` viewer timeline (password protected)
- `GET /admin` admin dashboard (separate admin login)
- `POST /api/admin/decision` **locked** — state is set in `lib/relationship-config.ts` and redeployed, not from a live button
- `GET /api/state` normalized state + milestones

## Changing the relationship state

Edit [`lib/relationship-config.ts`](lib/relationship-config.ts) and redeploy. Every
change is a visible commit in git history — that is the backup.

## Deployment

See `docs/deployment.md`.

## Integrations workflow

See `docs/integrations.md`.

## Setup checklist

See `docs/setup-checklist.md`.
