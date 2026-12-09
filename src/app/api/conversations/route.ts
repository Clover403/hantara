import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function GET() {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({ where: { id: jwtUser.userId } })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ buyerId: dbUser.id }, { seller: { userId: dbUser.id } }],
      },
      include: {
        buyer: { select: { id: true, name: true, avatarUrl: true } },
        seller: {
          select: {
            id: true, storeName: true,
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
        product: { select: { id: true, name: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    })

    const result = conversations.map((conv: typeof conversations[0]) => {
      const isBuyer = conv.buyer.id === dbUser.id
      return {
        id: conv.id,
        otherParty: isBuyer
          ? { id: conv.seller.user.id, name: conv.seller.storeName, avatarUrl: conv.seller.user.avatarUrl }
          : { id: conv.buyer.id, name: conv.buyer.name, avatarUrl: conv.buyer.avatarUrl },
        product: conv.product,
        lastMessage: conv.messages[0] || null,
        unreadCount: 0,
        updatedAt: conv.updatedAt,
      }
    })

    return NextResponse.json(result)
  } catch (error) {
    return createRouteErrorResponse('Conversations GET error', error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({ where: { id: jwtUser.userId } })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const { sellerId, productId } = await req.json()
    if (!sellerId) return NextResponse.json({ error: 'sellerId required' }, { status: 400 })

    // Find or create conversation
    const existing = await prisma.conversation.findFirst({
      where: {
        buyerId: dbUser.id,
        sellerId,
        ...(productId ? { productId } : {}),
      },
    })

    if (existing) return NextResponse.json(existing)

    const conversation = await prisma.conversation.create({
      data: {
        buyerId: dbUser.id,
        sellerId,
        productId: productId || null,
      },
    })

    return NextResponse.json(conversation, { status: 201 })
  } catch (error) {
    return createRouteErrorResponse('Conversation POST error', error)
  }
}
