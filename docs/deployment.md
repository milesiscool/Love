# Deployment Guide

## Vercel (primary)

1. Import this repo into Vercel.
2. Set the environment variables listed in the README.
3. Enable production deployments from `main`.
4. Confirm `GET /login` and `GET /admin/login` load.

## How deploys happen

Vercel's GitHub integration builds every push. Pushes to `main` go to
production and other branches get preview URLs. There are no GitHub Actions
deploy workflows, so no repository secrets are needed.

## iOS home screen install

1. Open the deployed site in Safari.
2. Tap Share.
3. Tap "Add to Home Screen".
4. Launch from icon for standalone app mode.
