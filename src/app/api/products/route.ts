import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const province = searchParams.get('province') || ''
  const city = searchParams.get('city') || ''
  const district = searchParams.get('district') || ''
  const sellerType = searchParams.get('sellerType') || ''
  const sort = searchParams.get('sort') || 'newest'
  const minPrice = Number(searchParams.get('minPrice')) || undefined
  const maxPrice = Number(searchParams.get('maxPrice')) || undefined
  const page = Number(searchParams.get('page')) || 1
  const limit = Number(searchParams.get('limit')) || 12

  try {
    const where: any = {
      isActive: true,
      AND: [
        q ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { seller: { storeName: { contains: q, mode: 'insensitive' } } },
          ]
        } : {},
        category ? { category: { slug: category } } : {},
        province ? { province } : {},
        city ? { city } : {},
        district ? { location: district } : {},
        sellerType ? { seller: { type: sellerType as any } } : {},
        minPrice ? { price: { gte: minPrice } } : {},
        maxPrice ? { price: { lte: maxPrice } } : {},
      ]
    }

    const orderBy: any =
      sort === 'price_asc' ? { price: 'asc' }
      : sort === 'price_desc' ? { price: 'desc' }
      : { createdAt: 'desc' }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { order: 'asc' }, take: 1 },
          seller: { select: { storeName: true, type: true, city: true } },
          category: { select: { name: true, slug: true } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({ products, total, page, totalPages: Math.ceil(total / limit) })
  } catch (error) {
    return createRouteErrorResponse('Products GET error', error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({
      where: { id: jwtUser.userId },
      include: { sellerProfile: true },
    })
    if (!dbUser?.sellerProfile) return NextResponse.json({ error: 'Not a seller' }, { status: 403 })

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
      isFeatured,
      allowDelivery,
      allowPickup,
    } = body

    if (!name || !description || !price || !unit || !stock || !categoryId || !province || !city) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const product = await prisma.product.create({
      data: {
        sellerId: dbUser.sellerProfile.id,
        categoryId,
        name,
        description,
        price: Number(price),
        unit,
        stock: Number(stock),
        location: location || city,
        province,
        city,
        isFeatured: isFeatured || false,
        isActive: false,
        allowDelivery: typeof allowDelivery === 'boolean' ? allowDelivery : true,
        allowPickup: typeof allowPickup === 'boolean' ? allowPickup : false,
        images: images?.length
          ? { create: images.map((url: string, i: number) => ({ url, order: i })) }
          : undefined,
      },
      include: {
        images: true,
        category: true,
        seller: true,
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    return createRouteErrorResponse('Product POST error', error)
  }
}
