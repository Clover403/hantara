import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'

export async function GET() {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { sellerProfile: true },
    })

    if (!dbUser?.sellerProfile) {
      return NextResponse.json({ error: 'Not a seller' }, { status: 403 })
    }

    const orders = await prisma.order.findMany({
      where: {
        items: { some: { product: { sellerId: dbUser.sellerProfile.id } } },
      },
      include: {
        buyer: { select: { name: true, avatarUrl: true } },
        items: {
          where: { product: { sellerId: dbUser.sellerProfile.id } },
          include: {
            product: {
              include: { images: { take: 1, orderBy: { order: 'asc' } } },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
