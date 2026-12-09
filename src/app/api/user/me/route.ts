import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'
import { isAdminUser } from '@/lib/admin'

export async function GET(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const full = new URL(req.url).searchParams.get('full') === 'true'

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: full ? {
        sellerProfile: {
          include: {
            _count: { select: { products: true } },
          },
        },
        cart: { include: { items: true } },
        sellerVerification: true,
      } : {
        sellerProfile: { select: { id: true, storeName: true, type: true, isVerified: true } },
        cart: { include: { items: true } },
        sellerVerification: { select: { id: true, status: true } },
      },
    })

    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    return NextResponse.json({
      ...dbUser,
      password: undefined,
      isSeller: !!dbUser.sellerProfile,
      isAdmin: isAdminUser(dbUser),
      cartCount: dbUser.cart?.items?.length || 0,
    })
  } catch (error) {
    return createRouteErrorResponse('User me GET error', error)
  }
}
