import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerUser } from '@/lib/auth'

const MIDTRANS_URL = 'https://app.sandbox.midtrans.com/snap/v1/transactions'

type MidtransResponse = {
  token: string
  redirect_url: string
}

export async function POST(req: NextRequest) {
  try {
    const jwtUser = await getServerUser()
    if (!jwtUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const serverKey = process.env.MIDTRANS_SERVER_KEY
    if (!serverKey) {
      return NextResponse.json({ error: 'MIDTRANS_SERVER_KEY belum dikonfigurasi' }, { status: 500 })
    }

    const { productId, quantity, shippingMethod } = await req.json()
    const qty = Number(quantity)

    if (!productId || !Number.isInteger(qty) || qty < 1) {
      return NextResponse.json({ error: 'Product dan quantity tidak valid' }, { status: 400 })
    }

    const [dbUser, product] = await Promise.all([
      prisma.user.findUnique({ where: { id: jwtUser.userId } }),
      prisma.product.findUnique({ where: { id: productId } }),
    ])

    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (!product || !product.isActive) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 })
    if (product.stock < qty) return NextResponse.json({ error: 'Stok produk tidak mencukupi' }, { status: 400 })

    const allowDelivery = (product as { allowDelivery?: boolean }).allowDelivery ?? true
    const allowPickup = (product as { allowPickup?: boolean }).allowPickup ?? false

    if (shippingMethod === 'DELIVERY' && !allowDelivery) {
      return NextResponse.json({ error: 'Metode antar tidak tersedia' }, { status: 400 })
    }
    if (shippingMethod === 'PICKUP' && !allowPickup) {
      return NextResponse.json({ error: 'Metode ambil tidak tersedia' }, { status: 400 })
    }

    const grossAmount = Math.round(product.price * qty)
    const midtransOrderId = `HTR-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

    const payload = {
      transaction_details: {
        order_id: midtransOrderId,
        gross_amount: grossAmount,
      },
      item_details: [
        {
          id: product.id,
          price: Math.round(product.price),
          quantity: qty,
          name: product.name.slice(0, 50),
        },
      ],
      customer_details: {
        first_name: dbUser.name,
        email: dbUser.email,
      },
      enabled_payments: ['gopay', 'bank_transfer', 'shopeepay', 'qris', 'echannel', 'permata_va'],
      callbacks: {
        finish: `${req.nextUrl.origin}/orders`,
      },
    }

    const auth = Buffer.from(`${serverKey}:`).toString('base64')
    const midtransRes = await fetch(MIDTRANS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify(payload),
    })

    const data = await midtransRes.json() as MidtransResponse | { error_messages?: string[] }

    if (!midtransRes.ok || !('token' in data)) {
      const err = 'error_messages' in data && data.error_messages?.length
        ? data.error_messages.join(', ')
        : 'Gagal membuat token Midtrans'
      return NextResponse.json({ error: err }, { status: 500 })
    }

    return NextResponse.json({
      token: data.token,
      redirectUrl: data.redirect_url,
      midtransOrderId,
      amount: grossAmount,
    })
  } catch (error) {
    console.error('Midtrans token error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
