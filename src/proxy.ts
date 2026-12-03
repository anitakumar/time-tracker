import NextAuth from 'next-auth'
import authConfig from '@/lib/auth.config'

// Built from the edge-safe config only (no Credentials/bcrypt/Prisma) since
// proxy.ts runs on the Edge runtime — see src/lib/auth.config.ts.
const { auth } = NextAuth(authConfig)

export default auth((req) => {
  if (!req.auth) {
    const loginUrl = new URL('/login', req.nextUrl.origin)
    return Response.redirect(loginUrl)
  }
})

export const config = {
  matcher: ['/((?!login|signup|api/auth|api/signup|_next/static|_next/image|favicon.ico).*)'],
}
