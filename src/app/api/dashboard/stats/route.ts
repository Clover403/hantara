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

    const sellerId = dbUser.sellerProfile.id

    const [totalProducts, orders, conversations] = await Promise.all([
      prisma.product.count({ where: { sellerId, isActive: true } }),
      prisma.order.findMany({
        where: { items: { some: { product: { sellerId } } } },
        select: { id: true, totalAmount: true, status: true },
      }),
      prisma.conversation.count({ where: { sellerId } }),
    ])

    const totalRevenue = orders
      .filter(o => o.status === 'DELIVERED')
      .reduce((sum: number, o: { totalAmount: number }) => sum + o.totalAmount, 0)

    return NextResponse.json({
      totalProducts,
      totalOrders: orders.length,
      totalRevenue,
      totalMessages: conversations,
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
