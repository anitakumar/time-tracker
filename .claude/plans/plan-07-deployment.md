# Plan 07 — Deployment (Vercel)

Source: `.claude/specs/spec-07-deployment.md`
Depends on: `plan-01` through `plan-06`, all implemented and working locally.
Stack decisions: Vercel Postgres, npm

## Context
Final step — takes the locally-working app (schema through monthly summary) live on Vercel with production OAuth apps and a production database. This is mostly configuration and verification rather than new code.

## Steps

1. **Repo**: push the project to a GitHub repo (if not already); confirm `.env`/`.env.local` are gitignored and no secrets are committed (check `plan-01`'s `.env.example` is the only env file tracked).

2. **Vercel project**: link the GitHub repo in the Vercel dashboard (or `vercel link` via CLI).

3. **Provision Vercel Postgres**: add the Postgres storage integration from the Vercel project dashboard — this auto-injects `POSTGRES_URL` (and related pooling/direct-connection vars) as environment variables. Confirm `prisma/schema.prisma`'s datasource URL env var name matches what Vercel injects (Vercel Postgres typically provides both a pooled and a direct URL — Prisma needs the direct URL for migrations and can use the pooled one, via `directUrl`, for runtime; set up `schema.prisma`'s `datasource` block with both `url` and `directUrl` if not already done in `plan-01`).

4. **Register production OAuth apps** (or add a second redirect URI to the existing dev apps):
   - Google Cloud Console: add authorized redirect URI `https://<production-domain>/api/auth/callback/google`.
   - GitHub OAuth App: add/update callback URL to `https://<production-domain>/api/auth/callback/github` (GitHub OAuth Apps support only one callback URL per app in some configurations — may need a second GitHub OAuth App for production vs. dev, confirm during setup).

5. **Set Vercel environment variables** (Production, and Preview if OAuth apps support multiple redirect URIs):
   - `AUTH_SECRET` (fresh value via `openssl rand -base64 32`, distinct from any local dev secret).
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` (production OAuth app credentials).
   - `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`.
   - `POSTGRES_URL` / `POSTGRES_URL_NON_POOLING` (or equivalent) — auto-set by the Postgres integration, just verify presence.

6. **Run migrations against production**: either add `prisma migrate deploy` as part of the Vercel build command (e.g. `prisma migrate deploy && next build` in `package.json`'s `build` script or Vercel's build settings), or run it manually once from local with the production connection string. Prefer wiring it into the build step so future migrations deploy automatically with each push.

7. **Deploy**: trigger via GitHub push (if auto-deploy is enabled) or `vercel --prod`. Confirm the build succeeds and Prisma client generation runs (`postinstall: prisma generate` in `package.json` is the standard way to guarantee this on Vercel's build).

8. **Verify end-to-end against production**:
   - Sign up via email/password, Google, and GitHub separately — confirm each creates a user and seeds default categories (`plan-02`/`plan-03`).
   - Confirm one user's data isn't visible to another (repeat `plan-02`'s isolation check against the production DB).
   - Exercise day view, weekly summary, and monthly summary end-to-end (`plan-04`/`plan-05`/`plan-06`) against production data.

9. **Post-deploy hardening**:
   - Rotate `AUTH_SECRET` and any OAuth credentials that were ever committed, pasted in chat, or shared during local dev.
   - Confirm Vercel's built-in analytics/logs are enabled (sufficient for v1 per spec — no additional monitoring setup required).
   - Optional: attach a custom domain; enable preview deployments for future branches/PRs (usually on by default for GitHub-linked projects).

## Files Touched
- `package.json` (`build`/`postinstall` scripts for `prisma generate` / `prisma migrate deploy`)
- `prisma/schema.prisma` (`directUrl` addition if needed for Vercel Postgres pooling)
- No new application code — this plan is configuration + verification.

## Verification
See step 8 above — this plan's verification *is* its final step, run against the live production URL rather than localhost.
