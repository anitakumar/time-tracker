# 07 — Deployment (Vercel)

Depends on: all prior specs implemented and working locally.

## Prerequisites

- GitHub repo with the Next.js project pushed  
- Vercel account linked to that GitHub repo  
- Google Cloud Console OAuth client (Web application), with authorized redirect URI set to `https://<your-domain>/api/auth/callback/google`  
- GitHub OAuth App, with callback URL set to `https://<your-domain>/api/auth/callback/github`

## Steps

1. **Provision Vercel Postgres**: from the Vercel project dashboard, add a Postgres storage integration. This injects `POSTGRES_URL` (and related) env vars automatically.  
2. **Run migrations** against the provisioned database (Prisma Migrate or Drizzle Kit `push`/`migrate`) — either via a Vercel build step or manually from local with the production connection string.  
3. **Set environment variables** in Vercel project settings:  
   - `AUTH_SECRET` (Auth.js session encryption secret — generate with `openssl rand -base64 32`)  
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`  
   - `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`  
   - `POSTGRES_URL` (auto-set by the Postgres integration, verify it's present)  
4. **Deploy**: connect the repo (or `vercel --prod` from the CLI). Vercel auto-detects and builds the Next.js app.  
5. **Verify**:  
   - Sign up via email/password, Google, and GitHub — confirm each creates a user and seeds default categories (`spec-03`)  
   - Confirm one user's data isn't visible to another (data isolation, `spec-02`)  
   - Exercise day/week/month views end-to-end against the production DB  
6. **Optional**: attach a custom domain, enable Vercel's preview deployments for future branches/PRs.

## Post-Deploy

- Rotate `AUTH_SECRET` and OAuth credentials if they were ever committed or shared during local dev  
- Set up basic monitoring/alerts (Vercel's built-in analytics/logs are sufficient for v1)

