import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { isAdminUser } from '@/lib/admin'

export async function GET() {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      select: { id: true, email: true },
    })

    if (!isAdminUser(dbUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [orderItems, pendingVerifications, pendingProducts] = await Promise.all([
      prisma.orderItem.findMany({
        where: {
          order: { status: { not: 'CANCELLED' } },
          product: { isActive: true },
        },
        select: { quantity: true, price: true },
      }),
      prisma.sellerVerification.count({ where: { status: 'PENDING' } }),
      prisma.product.count({ where: { isActive: false } }),
    ])

    const totalSoldListings = orderItems.reduce((sum, item) => sum + item.quantity, 0)
    const totalRevenue = orderItems.reduce((sum, item) => sum + item.quantity * item.price, 0)

    return NextResponse.json({
      totalSoldListings,
      totalRevenue,
      pendingVerifications,
      pendingProducts,
    })
  } catch (error) {
    console.error('Admin stats GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
