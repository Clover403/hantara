import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'

export async function GET() {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const verification = await prisma.sellerVerification.findUnique({
      where: { userId: jwtUser.userId },
    })

    return NextResponse.json(verification || null)
  } catch (error) {
    console.error('Seller verify GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Check if already a seller
    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { sellerProfile: true, sellerVerification: true },
    })

    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (dbUser.sellerProfile) {
      return NextResponse.json({ error: 'Already a verified seller' }, { status: 409 })
    }
    if (dbUser.sellerVerification?.status === 'PENDING') {
      return NextResponse.json({ error: 'Pengajuan sedang dalam proses peninjauan' }, { status: 409 })
    }

    const { storeName, type, description, location, province, city, phone, ktpUrl, farmUrl, mockAutoApprove } = await req.json()

    if (!storeName || !province || !city || !location) {
      return NextResponse.json({ error: 'Semua field wajib diisi' }, { status: 400 })
    }

    const safeKtpUrl = ktpUrl || 'https://placehold.co/1200x800/png?text=KTP+Mock'
    const safeFarmUrl = farmUrl || 'https://placehold.co/1200x800/png?text=Farm+Mock'
    const shouldApprove = mockAutoApprove === true

    const verification = await prisma.sellerVerification.upsert({
      where: { userId: jwtUser.userId },
      update: {
        storeName, type: type || 'FARMER', description,
        location, province, city, phone,
        ktpUrl: safeKtpUrl,
        farmUrl: safeFarmUrl,
        status: shouldApprove ? 'APPROVED' : 'PENDING',
        adminNote: shouldApprove ? 'Mock verification approved automatically.' : 'Pengajuan sedang ditinjau admin.',
      },
      create: {
        userId: jwtUser.userId,
        storeName, type: type || 'FARMER', description,
        location, province, city, phone,
        ktpUrl: safeKtpUrl,
        farmUrl: safeFarmUrl,
        status: shouldApprove ? 'APPROVED' : 'PENDING',
        adminNote: shouldApprove ? 'Mock verification approved automatically.' : 'Pengajuan sedang ditinjau admin.',
      },
    })

    let createdSellerProfile: Awaited<ReturnType<typeof prisma.sellerProfile.create>> | null = null
    if (shouldApprove && !dbUser.sellerProfile) {
      createdSellerProfile = await prisma.sellerProfile.create({
        data: {
          userId: jwtUser.userId,
          storeName,
          type: type || 'FARMER',
          description,
          location,
          province,
          city,
          phone,
          isVerified: true,
        },
      })
    }

    return NextResponse.json({ verification, sellerProfile: createdSellerProfile, mock: shouldApprove }, { status: 201 })
  } catch (error) {
    console.error('Seller verify POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
