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

    const products = await prisma.product.findMany({
      where: { sellerId: dbUser.sellerProfile.id },
      include: {
        images: { take: 1, orderBy: { order: 'asc' } },
        category: { select: { name: true } },
        _count: { select: { orderItems: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
