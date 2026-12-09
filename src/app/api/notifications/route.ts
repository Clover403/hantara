import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'

export async function GET() {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const verification = await prisma.sellerVerification.findUnique({
      where: { userId: jwtUser.userId },
      select: {
        id: true,
        status: true,
        adminNote: true,
        updatedAt: true,
      },
    })

    const notifications = verification && verification.status !== 'PENDING'
      ? [
          {
            id: verification.id,
            title: verification.status === 'APPROVED' ? 'Pengajuan Seller Disetujui' : 'Pengajuan Seller Ditolak',
            message:
              verification.adminNote ||
              (verification.status === 'APPROVED'
                ? 'Selamat! Kamu sudah bisa mulai berjualan.'
                : 'Pengajuan seller ditolak. Silakan cek catatan admin dan ajukan ulang.'),
            type: 'SELLER_VERIFICATION',
            isRead: false,
            createdAt: verification.updatedAt,
          },
        ]
      : []

    return NextResponse.json(notifications)
  } catch (error) {
    console.error('Notifications GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await req.json().catch(() => ({}))

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Notifications PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
