'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatPrice, formatDate } from '@/lib/utils'

type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

interface SellerOrder {
  id: string
  status: OrderStatus
  totalAmount: number
  shippingAddress: string
  notes: string | null
  createdAt: string
  buyer: { name: string; avatarUrl: string | null }
  items: {
    id: string
    quantity: number
    price: number
    product: { id: string; name: string; unit: string; images: { url: string }[] }
  }[]
}

const STATUS_OPTIONS: { value: OrderStatus; label: string; color: string }[] = [
  { value: 'PENDING', label: 'Menunggu Konfirmasi', color: 'text-yellow-600 bg-yellow-50' },
  { value: 'CONFIRMED', label: 'Dikonfirmasi', color: 'text-blue-600 bg-blue-50' },
  { value: 'PROCESSING', label: 'Diproses', color: 'text-indigo-600 bg-indigo-50' },
  { value: 'SHIPPED', label: 'Dikirim', color: 'text-purple-600 bg-purple-50' },
  { value: 'DELIVERED', label: 'Diterima', color: 'text-green-600 bg-green-50' },
  { value: 'CANCELLED', label: 'Dibatalkan', color: 'text-red-600 bg-red-50' },
]

export default function DashboardOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<SellerOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/orders')
      if (res.status === 401) { router.push('/login'); return }
      if (!res.ok) throw new Error()
      const data = await res.json()
      setOrders(data)
    } catch {
      toast.error('Gagal memuat pesanan')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error()
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
      toast.success('Status pesanan diperbarui')
    } catch {
      toast.error('Gagal mengupdate status')
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = orders.filter(o => filterStatus === 'all' || o.status === filterStatus)

  if (loading) {
    return (
      <div className="min-h-screen pt-24! pb-16! px-4! max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24! pb-16! px-4! max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pesanan Masuk</h1>
        <p className="text-gray-500 text-sm mt-1">{orders.length} total pesanan</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filterStatus === 'all' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          Semua ({orders.length})
        </button>
        {STATUS_OPTIONS.map(s => {
          const count = orders.filter(o => o.status === s.value).length
          return count > 0 ? (
            <button
              key={s.value}
              onClick={() => setFilterStatus(s.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filterStatus === s.value ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {s.label} ({count})
            </button>
          ) : null
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">{orders.length === 0 ? 'Belum ada pesanan masuk.' : 'Tidak ada pesanan dengan status ini.'}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const status = STATUS_OPTIONS.find(s => s.value === order.status)!
            const isExpanded = expandedId === order.id

            return (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div
                  className="px-6 py-4 flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm shrink-0">
                      {order.buyer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{order.buyer.name}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                      {status.label}
                    </span>
                    <span className="font-bold text-green-600">{formatPrice(order.totalAmount)}</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 px-6 py-4 space-y-4">
                    {/* Items */}
                    <div className="space-y-3">
                      {order.items.map(item => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                            {item.product.images[0] ? (
                              <Image src={item.product.images[0].url} alt={item.product.name} width={40} height={40} className="object-cover w-full h-full" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">🌿</div>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{item.product.name}</p>
                            <p className="text-xs text-gray-500">{item.quantity} {item.product.unit} × {formatPrice(item.price)}</p>
                          </div>
                          <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                        </div>
                      ))}
                    </div>

                    {/* Address & Notes */}
                    <div className="bg-gray-50 rounded-xl p-3 text-sm">
                      <p className="text-gray-500 text-xs font-medium mb-1">Alamat Pengiriman</p>
                      <p className="text-gray-800">{order.shippingAddress}</p>
                      {order.notes && (
                        <>
                          <p className="text-gray-500 text-xs font-medium mt-2 mb-1">Catatan</p>
                          <p className="text-gray-800">{order.notes}</p>
                        </>
                      )}
                    </div>

                    {/* Update Status */}
                    <div className="flex items-center gap-3">
                      <label className="text-sm text-gray-600 font-medium shrink-0">Update Status:</label>
                      <select
                        value={order.status}
                        onChange={e => handleUpdateStatus(order.id, e.target.value as OrderStatus)}
                        disabled={updatingId === order.id || order.status === 'DELIVERED' || order.status === 'CANCELLED'}
                        className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:border-green-400 outline-none bg-white disabled:opacity-50"
                      >
                        {STATUS_OPTIONS.map(s => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
