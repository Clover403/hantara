import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const conversation = await prisma.conversation.findFirst({
      where: {
        id,
        OR: [{ buyerId: jwtUser.userId }, { seller: { userId: jwtUser.userId } }],
      },
      include: {
        buyer: { select: { id: true, name: true, avatarUrl: true } },
        seller: {
          select: {
            id: true,
            storeName: true,
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            images: { take: 1, orderBy: { order: 'asc' } },
          },
        },
        messages: {
          include: {
            sender: { select: { id: true, name: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
          take: 100,
        },
      },
    })

    if (!conversation) return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    return NextResponse.json(conversation)
  } catch (error) {
    return createRouteErrorResponse('Conversation detail error', error)
  }
}
