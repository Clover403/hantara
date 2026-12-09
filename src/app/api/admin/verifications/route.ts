import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { isAdminUser } from '@/lib/admin'

// GET /api/admin/verifications — list all pending verifications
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

    const verifications = await prisma.sellerVerification.findMany({
      include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(verifications)
  } catch (error) {
    console.error('Admin verifications GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/admin/verifications — approve or reject a verification
export async function PATCH(req: NextRequest) {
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

    const { verificationId, action, adminNote } = await req.json()
    // action: 'APPROVE' | 'REJECT'
    if (!verificationId || !action) {
      return NextResponse.json({ error: 'verificationId and action are required' }, { status: 400 })
    }

    const verification = await prisma.sellerVerification.findUnique({
      where: { id: verificationId },
      include: { user: true },
    })
    if (!verification) return NextResponse.json({ error: 'Verification not found' }, { status: 404 })

    if (action === 'APPROVE') {
      // Update status + upsert SellerProfile
      await prisma.$transaction([
        prisma.sellerVerification.update({
          where: { id: verificationId },
          data: { status: 'APPROVED', adminNote: adminNote || 'Pengajuan seller Anda disetujui.' },
        }),
        prisma.sellerProfile.upsert({
          where: { userId: verification.userId },
          update: {
            storeName: verification.storeName,
            type: verification.type,
            description: verification.description || '',
            location: verification.location,
            province: verification.province,
            city: verification.city,
            phone: verification.phone || '',
            isVerified: true,
          },
          create: {
            userId: verification.userId,
            storeName: verification.storeName,
            type: verification.type,
            description: verification.description || '',
            location: verification.location,
            province: verification.province,
            city: verification.city,
            phone: verification.phone || '',
            isVerified: true,
          },
        }),
      ])
      return NextResponse.json({ message: 'Verification approved and seller profile created' })
    }

    if (action === 'REJECT') {
      const reason = adminNote || 'Dokumen tidak valid'
      await prisma.sellerVerification.update({
        where: { id: verificationId },
        data: { status: 'REJECTED', adminNote: reason },
      })
      return NextResponse.json({ message: 'Verification rejected' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Admin verifications PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
