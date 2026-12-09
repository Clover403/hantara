import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ itemId: string }> }) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { itemId } = await params
    const { quantity } = await req.json()

    if (!quantity || quantity < 1) {
      return NextResponse.json({ error: 'Quantity must be at least 1' }, { status: 400 })
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { cart: true },
    })

    if (!dbUser?.cart) return NextResponse.json({ error: 'Cart not found' }, { status: 404 })

    const updated = await prisma.cartItem.update({
      where: { id: itemId, cartId: dbUser.cart.id },
      data: { quantity },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return createRouteErrorResponse('Cart item PATCH error', error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ itemId: string }> }) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { itemId } = await params

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { cart: true },
    })

    if (!dbUser?.cart) return NextResponse.json({ error: 'Cart not found' }, { status: 404 })

    await prisma.cartItem.delete({
      where: { id: itemId, cartId: dbUser.cart.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return createRouteErrorResponse('Cart item DELETE error', error)
  }
}
