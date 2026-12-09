import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({ where: { id: jwtUser.userId } })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const { conversationId, content } = await req.json()
    if (!conversationId || !content?.trim()) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    // Verify user is part of this conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [{ buyerId: dbUser.id }, { seller: { userId: dbUser.id } }],
      },
    })
    if (!conversation) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.message.create({
        data: {
          conversationId,
          senderId: dbUser.id,
          content: content.trim(),
        },
        include: {
          sender: { select: { id: true, name: true, avatarUrl: true } },
        },
      })

      await tx.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      })

      return created
    })

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    return createRouteErrorResponse('Message POST error', error)
  }
}
