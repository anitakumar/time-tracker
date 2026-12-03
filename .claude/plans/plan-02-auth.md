# Plan 02 — Authentication & Multi-User

Source: `.claude/specs/spec-02-auth.md`
Depends on: `plan-01-database-schema.md` (User, Account tables)
Stack decisions: Auth.js (NextAuth v5 for App Router), Prisma adapter, JWT sessions, npm

## Context
Every later feature (categories, day view, summaries) requires a logged-in user and must be scoped to that user's `id` server-side. This plan wires up Auth.js with three providers (Google, GitHub, credentials) and establishes the one server-side pattern — "get the session user id, never trust client input" — that every subsequent API route depends on.

## Goals
- Sign up / log in / log out via Google OAuth, GitHub OAuth, and email+password.
- Sessions persist via secure httpOnly cookie (JWT strategy, per spec's recommendation).
- All app routes require auth; unauthenticated users are redirected to sign-in.
- New-user seeding hook fires exactly once, on first successful signup via any provider.

## Steps

1. **Install Auth.js**
   - `npm install next-auth@beta @auth/prisma-adapter bcrypt`
   - `npm install -D @types/bcrypt`

2. **Register OAuth apps** (can be done in parallel with coding, but needed before end-to-end testing):
   - Google Cloud Console → OAuth client (Web application) → redirect URI `http://localhost:3000/api/auth/callback/google` for dev.
   - GitHub OAuth App → callback URL `http://localhost:3000/api/auth/callback/github` for dev.
   - Store credentials in `.env` as `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET`, `AUTH_GITHUB_ID`/`AUTH_GITHUB_SECRET`, `AUTH_SECRET` (`openssl rand -base64 32`). Production callback URLs and env vars are handled in `spec-07`.

3. **Configure Auth.js** in `src/lib/auth.ts`:
   - `PrismaAdapter(prisma)` — confirms the `Account` model in `schema.prisma` matches the adapter's expected shape (flagged as a to-verify item in `plan-01-database-schema.md`, step 3).
   - Providers: `Google`, `GitHub`, `Credentials` (email/password — `authorize()` looks up `User` by email, compares `passwordHash` with `bcrypt.compare`).
   - `session: { strategy: 'jwt' }` per the spec's recommendation for v1.
   - `callbacks.jwt` / `callbacks.session`: attach `user.id` onto the token/session so server code can read it without a DB round-trip.
   - `events.createUser` (or equivalent first-login hook): call the seeding function from `plan-03-categories-and-sublists.md` step 3 to populate default categories/sub-lists. Note: the adapter's `createUser` event fires for OAuth signups; for the credentials provider (no adapter-managed user creation), seed explicitly inside the signup API route instead — document this asymmetry clearly in code comments since it's an easy bug to reintroduce.
   - Export `handlers`, `auth`, `signIn`, `signOut` per the Auth.js v5 App Router pattern; wire `src/app/api/auth/[...nextauth]/route.ts` to `handlers`.

4. **Credentials signup route** (`src/app/api/signup/route.ts` or a server action):
   - Validate email/password, check for existing user, hash password with `bcrypt.hash` (cost factor 10–12), create `User` row, trigger the same seeding call as step 3's OAuth path, then sign the user in (or redirect to login).

5. **Middleware for route protection** (`src/middleware.ts`):
   - Use Auth.js middleware (`export { auth as middleware } from '@/lib/auth'`) with a `matcher` covering all app routes except `/login`, `/signup`, `/api/auth/*`, and static assets.
   - Unauthenticated requests to protected routes redirect to `/login`.

6. **UI pages**:
   - `src/app/login/page.tsx` — email/password form + "Continue with Google" / "Continue with GitHub" buttons (`signIn('google')`, `signIn('github')`).
   - `src/app/signup/page.tsx` — email/password form posting to the signup route; OAuth buttons reuse the same sign-in flow (auto-creates a user on first login per spec).
   - A minimal authenticated layout shell that reads the session server-side (`auth()`) and exposes the user's name/email + a logout control, used by `spec-04`'s day view.

7. **Server-side data isolation pattern**: establish and document the convention used by every future API route/server action — call `const session = await auth()`, 401 if absent, and always filter/write with `session.user.id`. Put a short example in `src/lib/auth.ts` or a `src/lib/get-current-user.ts` helper so `spec-03`–`spec-06` route implementations follow one pattern instead of reinventing it.

## Files Touched
- `src/lib/auth.ts` (new)
- `src/app/api/auth/[...nextauth]/route.ts` (new)
- `src/app/api/signup/route.ts` (new)
- `src/middleware.ts` (new)
- `src/app/login/page.tsx`, `src/app/signup/page.tsx` (new)
- `.env` additions

## Verification
- Sign up with email/password → user row created with hashed password, default categories seeded (once `plan-03` seeding function exists — can stub it initially and wire the real call in during `plan-03`).
- Sign in with Google and with GitHub (separately) → each creates a new user + `Account` row on first login, seeds defaults.
- Log out → session cookie cleared, protected routes redirect to `/login`.
- Attempt to hit a protected route while logged out → redirected, no data leaked.
- Confirm two different logged-in users see only their own data once `plan-03`/`plan-04` add real queries (cross-check during those plans' verification, not fully testable in isolation here).
