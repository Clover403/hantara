import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function GET() {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: {
        cart: {
          include: {
            items: {
              include: {
                product: {
                  include: {
                    images: { take: 1, orderBy: { order: 'asc' } },
                    seller: { select: { storeName: true } },
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    if (!dbUser.cart) return NextResponse.json({ items: [], total: 0 })

    const items = dbUser.cart.items
    const total = items.reduce((sum: number, item: (typeof items)[0]) => sum + item.product.price * item.quantity, 0)

    return NextResponse.json({ items, total })
  } catch (error) {
    return createRouteErrorResponse('Cart GET error', error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({ where: { id: jwtUser.userId } })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const { productId, quantity = 1 } = await req.json()
    if (!productId) return NextResponse.json({ error: 'productId required' }, { status: 400 })

    // Check product exists
    const product = await prisma.product.findUnique({ where: { id: productId, isActive: true } })
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })

    // Get or create cart
    let cart = await prisma.cart.findUnique({ where: { userId: dbUser.id } })
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: dbUser.id } })
    }

    // Upsert cart item
    const cartItem = await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      update: { quantity: { increment: quantity } },
      create: { cartId: cart.id, productId, quantity },
    })

    return NextResponse.json(cartItem, { status: 201 })
  } catch (error) {
    return createRouteErrorResponse('Cart POST error', error)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { cartItemId } = await req.json()

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { cart: true },
    })

    if (!dbUser?.cart) return NextResponse.json({ error: 'Cart not found' }, { status: 404 })

    await prisma.cartItem.delete({
      where: { id: cartItemId, cartId: dbUser.cart.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return createRouteErrorResponse('Cart DELETE error', error)
  }
}
