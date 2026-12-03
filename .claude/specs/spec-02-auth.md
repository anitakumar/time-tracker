# 02 — Authentication & Multi-User

Depends on: `spec-01-database-schema.md` (users, accounts tables).

## Requirements

- Auth provider: Auth.js (NextAuth) configured with:  
  - Google OAuth  
  - GitHub OAuth  
  - Credentials (email \+ password)  
- Sign up: email \+ password (hashed with bcrypt or argon2) — Google/GitHub sign-in auto-creates a user on first login  
- Log in / log out  
- Session persists across visits via secure, httpOnly session cookie  
- Password reset flow (email link) — at minimum a v1.1 item if not in initial launch

## Data Isolation

- Every read/write in the app is scoped server-side to the logged-in user's `id` — never trust a client-supplied `user_id`  
- No user can view or modify another user's rows, even by guessing/tampering with IDs — enforce in API routes / server actions, not just hidden in the UI  
- Unauthenticated visitors are redirected to a login/signup page; no app data is visible without logging in

## New User Onboarding

- On first successful signup (any provider), seed that user's `categories` \+ `category_details` with the defaults described in `spec-03-categories-and-sublists.md`, so the time grid isn't empty on day one

## Implementation Notes

- Register OAuth apps (Google Cloud Console, GitHub OAuth Apps) — client ID/secret go into Vercel env vars (see `spec-07-deployment.md`)  
- Auth.js session strategy: JWT or database sessions — database sessions are simpler to revoke but add a query per request; JWT is faster but harder to force-invalidate. Pick JWT for v1 unless there's a specific need to revoke sessions server-side.

