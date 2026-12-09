import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'hantara_super_secret_jwt_key_2026_please_change_in_production'
)
const COOKIE_NAME = 'hantara_token'
const TOKEN_EXPIRY = '7d'

export interface JWTPayload {
  userId: string
  email: string
  name: string
}

export async function signJWT(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(JWT_SECRET)
}

export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as JWTPayload
  } catch {
    return null
  }
}

/** Get token from Next.js server cookies (Server Components / Route Handlers) */
export async function getServerToken(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get(COOKIE_NAME)?.value
}

/** Get token from incoming Request (Middleware) */
export function getRequestToken(request: NextRequest): string | undefined {
  return request.cookies.get(COOKIE_NAME)?.value
}

/** Verify token from server cookies and return payload */
export async function getServerUser(): Promise<JWTPayload | null> {
  const token = await getServerToken()
  if (!token) return null
  return verifyJWT(token)
}

/** Set auth cookie options */
export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  }
}

export { COOKIE_NAME }
