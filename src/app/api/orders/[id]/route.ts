import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const { status } = await req.json()

    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { sellerProfile: true },
    })

    if (!dbUser?.sellerProfile) {
      return NextResponse.json({ error: 'Not a seller' }, { status: 403 })
    }

    // Verify this order contains products from this seller
    const order = await prisma.order.findFirst({
      where: {
        id,
        items: { some: { product: { sellerId: dbUser.sellerProfile.id } } },
      },
    })

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
