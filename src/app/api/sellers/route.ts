import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { sellerProfile: true },
    })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (dbUser.sellerProfile) {
      return NextResponse.json({ message: 'Already a seller', seller: dbUser.sellerProfile })
    }

    const { storeName, type, description, location, province, city, phone } = await req.json()
    if (!storeName || !province || !city || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const sellerProfile = await prisma.sellerProfile.create({
      data: {
        userId: dbUser.id,
        storeName,
        type: type || 'FARMER',
        description,
        location,
        province,
        city,
        phone,
      },
    })

    return NextResponse.json(sellerProfile, { status: 201 })
  } catch (error) {
    console.error('Seller POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
