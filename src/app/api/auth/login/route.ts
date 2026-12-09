import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signJWT, getAuthCookieOptions, COOKIE_NAME } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !user.password) {
      return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 })
    }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 })
    }

    const token = await signJWT({ userId: user.id, email: user.email, name: user.name })

    const response = NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
    })
    response.cookies.set(COOKIE_NAME, token, getAuthCookieOptions())
    return response
  } catch (error) {
    return createRouteErrorResponse('Login error', error)
  }
}
