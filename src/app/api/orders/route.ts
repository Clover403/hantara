import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

type TransactionClient = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>

export async function GET() {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({ where: { id: jwtUser.userId } })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const orders = await prisma.order.findMany({
      where: { buyerId: dbUser.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { take: 1, orderBy: { order: 'asc' } },
              },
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

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: {
        cart: {
          include: {
            items: { include: { product: true } },
          },
        },
      },
    })

    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const {
      shippingAddress,
      notes,
      productId,
      quantity,
      shippingMethod,
      paymentStatus,
      midtransOrderId,
      fromBuyNow,
    } = await req.json()

    if (!shippingAddress) {
      return NextResponse.json({ error: 'Shipping address required' }, { status: 400 })
    }

    if (fromBuyNow || productId) {
      if (!productId || !quantity) {
        return NextResponse.json({ error: 'Product and quantity are required' }, { status: 400 })
      }

      const qty = Number(quantity)
      if (!Number.isInteger(qty) || qty < 1) {
        return NextResponse.json({ error: 'Invalid quantity' }, { status: 400 })
      }

      const product = await prisma.product.findUnique({ where: { id: productId } })
      if (!product || !product.isActive) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 })
      }
      if (product.stock < qty) {
        return NextResponse.json({ error: 'Insufficient stock' }, { status: 400 })
      }

      const allowDelivery = (product as { allowDelivery?: boolean }).allowDelivery ?? true
      const allowPickup = (product as { allowPickup?: boolean }).allowPickup ?? false

      if (shippingMethod === 'DELIVERY' && !allowDelivery) {
        return NextResponse.json({ error: 'Metode antar tidak tersedia untuk produk ini' }, { status: 400 })
      }
      if (shippingMethod === 'PICKUP' && !allowPickup) {
        return NextResponse.json({ error: 'Metode ambil tidak tersedia untuk produk ini' }, { status: 400 })
      }

      const totalAmount = product.price * qty
      const composedNotes = [
        shippingMethod ? `Metode Pengiriman: ${shippingMethod === 'PICKUP' ? 'Ambil Sendiri' : 'Diantar Penjual'}` : null,
        paymentStatus ? `Pembayaran: ${paymentStatus}` : null,
        midtransOrderId ? `Ref Midtrans: ${midtransOrderId}` : null,
        notes || null,
      ].filter(Boolean).join('\n')

      const order = await prisma.$transaction(async (tx: TransactionClient) => {
        // Idempotency: avoid duplicate order creation for same Midtrans reference
        if (midtransOrderId) {
          const existing = await tx.order.findFirst({
            where: {
              buyerId: dbUser.id,
              notes: { contains: `Ref Midtrans: ${midtransOrderId}` },
            },
            include: {
              items: { include: { product: { include: { images: { take: 1 } } } } },
            },
            orderBy: { createdAt: 'desc' },
          })
          if (existing) return existing
        }

        // Reserve stock atomically
        const stockUpdated = await tx.product.updateMany({
          where: { id: productId, isActive: true, stock: { gte: qty } },
          data: { stock: { decrement: qty } },
        })

        if (stockUpdated.count === 0) {
          throw new Error('INSUFFICIENT_STOCK')
        }

        return tx.order.create({
          data: {
            buyerId: dbUser.id,
            totalAmount,
            shippingAddress,
            notes: composedNotes || null,
            // Order tetap menunggu proses seller, status pembayaran tetap tercatat di notes
            status: 'PENDING',
            items: {
              create: {
                productId,
                quantity: qty,
                price: product.price,
              },
            },
          },
          include: {
            items: { include: { product: { include: { images: { take: 1 } } } } },
          },
        })
      })

      return NextResponse.json(order, { status: 201 })
    }

    if (!dbUser.cart || dbUser.cart.items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    const cartItems = dbUser.cart.items
    const totalAmount = cartItems.reduce(
      (sum: number, item: (typeof cartItems)[0]) => sum + item.product.price * item.quantity,
      0
    )

    // Create order in a transaction
    const order = await prisma.$transaction(async (tx: TransactionClient) => {
      for (const item of cartItems) {
        const stockUpdated = await tx.product.updateMany({
          where: {
            id: item.productId,
            isActive: true,
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        })

        if (stockUpdated.count === 0) {
          throw new Error('INSUFFICIENT_STOCK')
        }
      }

      const newOrder = await tx.order.create({
        data: {
          buyerId: dbUser.id,
          totalAmount,
          shippingAddress,
          notes,
          status: 'PENDING',
          items: {
            create: cartItems.map((item: (typeof cartItems)[0]) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: {
          items: { include: { product: { include: { images: { take: 1 } } } } },
        },
      })

      // Clear cart
      await tx.cartItem.deleteMany({ where: { cartId: dbUser.cart!.id } })

      return newOrder
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'INSUFFICIENT_STOCK') {
      return NextResponse.json({ error: 'Stok produk tidak mencukupi' }, { status: 400 })
    }
    return createRouteErrorResponse('Order POST error', error)
  }
}
