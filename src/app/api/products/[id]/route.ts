import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const product = await prisma.product.findFirst({
      where: { id, isActive: true },
      include: {
        images: { orderBy: { order: 'asc' } },
        seller: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
        category: true,
      },
    })

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    return NextResponse.json(product)
  } catch (error) {
    return createRouteErrorResponse('Product detail GET error', error)
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { sellerProfile: true },
    })

    if (!dbUser?.sellerProfile) {
      return NextResponse.json({ error: 'Not a seller' }, { status: 403 })
    }

    const existing = await prisma.product.findFirst({
      where: { id, sellerId: dbUser.sellerProfile.id },
    })

    if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 })

    const body = await req.json()
    const {
      name,
      description,
      price,
      unit,
      stock,
      categoryId,
      location,
      province,
      city,
      images,
      isActive,
      allowDelivery,
      allowPickup,
    } = body

    if (!name || !description || !price || !unit || stock === undefined || !categoryId || !province || !city) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        categoryId,
        name,
        description,
        price: Number(price),
        unit,
        stock: Number(stock),
        location: location || city,
        province,
        city,
        isActive: typeof isActive === 'boolean' ? isActive : existing.isActive,
        allowDelivery: typeof allowDelivery === 'boolean' ? allowDelivery : existing.allowDelivery,
        allowPickup: typeof allowPickup === 'boolean' ? allowPickup : existing.allowPickup,
        images: {
          deleteMany: {},
          create: Array.isArray(images)
            ? images.map((url: string, i: number) => ({ url, order: i }))
            : [],
        },
      },
      include: {
        images: { orderBy: { order: 'asc' } },
        category: true,
        seller: true,
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return createRouteErrorResponse('Product PUT error', error)
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { sellerProfile: true },
    })

    if (!dbUser?.sellerProfile) {
      return NextResponse.json({ error: 'Not a seller' }, { status: 403 })
    }

    const product = await prisma.product.findFirst({
      where: { id, sellerId: dbUser.sellerProfile.id },
    })

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })

    // Soft delete
    await prisma.product.update({ where: { id }, data: { isActive: false } })

    return NextResponse.json({ success: true })
  } catch (error) {
    return createRouteErrorResponse('Product DELETE error', error)
  }
}
