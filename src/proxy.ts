import { NextRequest, NextResponse } from 'next/server'
import { getRequestToken, verifyJWT } from '@/lib/auth'

const protectedRoutes = ['/profile', '/chat', '/cart', '/orders', '/dashboard', '/products/new', '/seller/verify', '/admin', '/notifications']

export async function proxy(request: NextRequest) {
  const token = getRequestToken(request)
  const user = token ? await verifyJWT(token) : null

  const pathname = request.nextUrl.pathname
  const isProtected = protectedRoutes.some(route => pathname.startsWith(route))

  if (isProtected && !user) {
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
