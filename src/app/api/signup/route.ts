import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import { prisma } from '@/lib/prisma'
import { seedDefaultCategoriesForUser } from '@/lib/categories'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : null
  const password = typeof body?.password === 'string' ? body.password : null

  if (!email || !password || password.length < 8) {
    return NextResponse.json(
      { error: 'Email and a password of at least 8 characters are required.' },
      { status: 400 },
    )
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({ data: { email, passwordHash } })

  // Adapter's createUser event only fires for OAuth signups — seed explicitly here.
  await seedDefaultCategoriesForUser(user.id)

  return NextResponse.json({ id: user.id, email: user.email }, { status: 201 })
}
