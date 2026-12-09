import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { isAdminUser } from '@/lib/admin'

export async function GET(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const adminUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      select: { id: true, email: true },
    })

    if (!isAdminUser(adminUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const status = new URL(req.url).searchParams.get('status') || 'PENDING'

    const where =
      status === 'ALL'
        ? {}
        : status === 'APPROVED'
          ? { isActive: true }
          : { isActive: false }

    const products = await prisma.product.findMany({
      where,
      include: {
        images: { take: 1, orderBy: { order: 'asc' } },
        category: { select: { name: true } },
        seller: {
          select: {
            id: true,
            storeName: true,
            userId: true,
            user: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('Admin products GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const adminUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      select: { id: true, email: true },
    })

    if (!isAdminUser(adminUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { productId, action, reviewNote } = await req.json()

    if (!productId || !action) {
      return NextResponse.json({ error: 'productId and action are required' }, { status: 400 })
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        seller: { select: { userId: true, storeName: true } },
      },
    })

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })

    if (action === 'APPROVE') {
      await prisma.product.update({
        where: { id: productId },
        data: {
          isActive: true,
        },
      })
      return NextResponse.json({ message: 'Product approved' })
    }

    if (action === 'REJECT') {
      const reason = reviewNote || 'Produk belum memenuhi standar listing.'

      await prisma.product.update({
        where: { id: productId },
        data: {
          isActive: false,
          description: `[REVIEW_NOTE:${reason}]\n${product.description.replace(/^\[REVIEW_NOTE:[^\]]*\]\n?/, '')}`,
        },
      })

      return NextResponse.json({ message: 'Product rejected' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Admin products PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
