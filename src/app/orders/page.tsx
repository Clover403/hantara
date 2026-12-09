'use client'

import { Suspense, useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Package, Clock, CheckCircle, Truck, XCircle, ChevronRight } from 'lucide-react'
import { formatPrice, formatDate } from '@/lib/utils'

type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

interface Order {
  id: string
  status: OrderStatus
  totalAmount: number
  shippingAddress: string
  notes: string | null
  createdAt: string
  items: {
    id: string
    quantity: number
    price: number
    product: {
      id: string
      name: string
      unit: string
      images: { url: string }[]
    }
  }[]
}

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: { label: 'Menunggu Konfirmasi', color: 'text-yellow-600 bg-yellow-50', icon: <Clock className="w-4 h-4" /> },
  CONFIRMED: { label: 'Dikonfirmasi', color: 'text-blue-600 bg-blue-50', icon: <CheckCircle className="w-4 h-4" /> },
  PROCESSING: { label: 'Diproses', color: 'text-indigo-600 bg-indigo-50', icon: <Package className="w-4 h-4" /> },
  SHIPPED: { label: 'Dikirim', color: 'text-purple-600 bg-purple-50', icon: <Truck className="w-4 h-4" /> },
  DELIVERED: { label: 'Diterima', color: 'text-green-600 bg-green-50', icon: <CheckCircle className="w-4 h-4" /> },
  CANCELLED: { label: 'Dibatalkan', color: 'text-red-600 bg-red-50', icon: <XCircle className="w-4 h-4" /> },
}

function OrdersContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [recovering, setRecovering] = useState(false)

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders')
      if (res.status === 401) { router.push('/login'); return }
      if (!res.ok) throw new Error()
      const data = await res.json()
      setOrders(data)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [router])

  const recoverMidtransOrder = useCallback(async () => {
    const orderId = searchParams.get('order_id')
    const transactionStatus = searchParams.get('transaction_status')

    if (!orderId) return
    if (!transactionStatus) return
    if (!['settlement', 'pending', 'capture'].includes(transactionStatus)) return

    const key = `midtrans:${orderId}`
    const raw = sessionStorage.getItem(key)
    if (!raw) return

    try {
      setRecovering(true)
      const payload = JSON.parse(raw) as {
        productId: string
        quantity: number
        shippingAddress: string
        shippingMethod: 'DELIVERY' | 'PICKUP'
        notes?: string
      }

      const paymentStatus = transactionStatus === 'settlement' || transactionStatus === 'capture' ? 'PAID' : 'PENDING'

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromBuyNow: true,
          productId: payload.productId,
          quantity: payload.quantity,
          shippingAddress: payload.shippingAddress,
          shippingMethod: payload.shippingMethod,
          notes: payload.notes || '',
          paymentStatus,
          midtransOrderId: orderId,
        }),
      })

      if (res.ok) {
        sessionStorage.removeItem(key)
      }
    } catch {
      // ignore silently, idempotency on server will handle retries
    } finally {
      setRecovering(false)
    }
  }, [searchParams])

  useEffect(() => {
    const run = async () => {
      await recoverMidtransOrder()
      await fetchOrders()
    }
    run()
  }, [fetchOrders, recoverMidtransOrder])

  if (loading || recovering) {
    return (
      <div className="min-h-screen pt-24! pb-16! px-4! max-w-3xl mx-auto">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="bg-gray-100 rounded-2xl h-40" />)}
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen pt-24! pb-16! flex flex-col items-center justify-center text-center px-4!">
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6">
          <Package className="w-12 h-12 text-green-300" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Belum Ada Pesanan</h2>
        <p className="text-gray-500 mb-8">Mulai belanja dan pesanan kamu akan muncul di sini.</p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
        >
          Mulai Belanja
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24! pb-16! px-4! max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Pesanan Saya</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const status = statusConfig[order.status]
          return (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{formatDate(order.createdAt)}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                  {status.icon}
                  {status.label}
                </span>
              </div>

              {/* Items */}
              <div className="px-6 py-4 space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                      {item.product.images[0] ? (
                        <Image
                          src={item.product.images[0].url}
                          alt={item.product.name}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">🌿</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.product.id}`} className="text-sm font-medium text-gray-900 hover:text-green-600 line-clamp-1">
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-gray-500">{item.quantity} {item.product.unit} × {formatPrice(item.price)}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Total Pembayaran</p>
                  <p className="text-lg font-bold text-green-600">{formatPrice(order.totalAmount)}</p>
                </div>
                <Link
                  href={`/orders/${order.id}`}
                  className="inline-flex items-center gap-1 text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  Detail <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-24! pb-16! px-4! max-w-3xl mx-auto">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="bg-gray-100 rounded-2xl h-40" />)}
          </div>
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  )
}
