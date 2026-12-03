import type { NextAuthConfig } from 'next-auth'
import Google from 'next-auth/providers/google'
import GitHub from 'next-auth/providers/github'

// Edge-safe subset of the full Auth.js config (src/lib/auth.ts). Used by
// proxy.ts, which runs on the Edge runtime and can't load bcrypt (a
// native Node module pulled in by the Credentials provider) or the Prisma
// adapter. OAuth providers here have no such dependency.
export default {
  providers: [Google, GitHub],
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
} satisfies NextAuthConfig
