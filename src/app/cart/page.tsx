'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/utils'

interface CartItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
    unit: string
    stock: number
    images: { url: string }[]
    seller: { storeName: string }
  }
}

export default function CartPage() {
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const fetchCart = useCallback(async () => {
    try {
      const res = await fetch('/api/cart')
      if (res.status === 401) { router.push('/login'); return }
      if (!res.ok) throw new Error()
      const data = await res.json()
      setItems(data.items || [])
      setTotal(data.total || 0)
    } catch {
      toast.error('Gagal memuat keranjang')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => { fetchCart() }, [fetchCart])

  const handleQuantityChange = async (itemId: string, newQty: number) => {
    if (newQty < 1) return
    setUpdatingId(itemId)
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQty }),
      })
      if (!res.ok) throw new Error()
      setItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity: newQty } : i))
      setTotal(prev => {
        const item = items.find(i => i.id === itemId)
        if (!item) return prev
        return prev - item.product.price * item.quantity + item.product.price * newQty
      })
    } catch {
      toast.error('Gagal mengupdate jumlah')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRemove = async (itemId: string) => {
    setUpdatingId(itemId)
    try {
      const res = await fetch(`/api/cart/${itemId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      const removed = items.find(i => i.id === itemId)
      setItems(prev => prev.filter(i => i.id !== itemId))
      if (removed) setTotal(prev => prev - removed.product.price * removed.quantity)
      toast.success('Produk dihapus dari keranjang')
    } catch {
      toast.error('Gagal menghapus produk')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleCheckout = async () => {
    const address = prompt('Masukkan alamat pengiriman:')
    if (!address) return
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shippingAddress: address }),
      })
      if (!res.ok) throw new Error()
      toast.success('Pesanan berhasil dibuat!')
      router.push('/orders')
    } catch {
      toast.error('Gagal membuat pesanan')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24! pb-16! px-4! max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-gray-100 rounded-2xl h-32" />
          ))}
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-24! pb-16! flex flex-col items-center justify-center text-center px-4!">
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-12 h-12 text-green-300" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Keranjang Kosong</h2>
        <p className="text-gray-500 mb-8">Belum ada produk di keranjang kamu.</p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
        >
          <Package className="w-5 h-5" />
          Belanja Sekarang
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24! pb-16! px-4! max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Keranjang Belanja</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex gap-4"
            >
              {/* Image */}
              <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-gray-50">
                {item.product.images[0] ? (
                  <Image
                    src={item.product.images[0].url}
                    alt={item.product.name}
                    width={96}
                    height={96}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">🌿</div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.product.id}`}
                  className="font-semibold text-gray-900 hover:text-green-600 transition-colors line-clamp-1"
                >
                  {item.product.name}
                </Link>
                <p className="text-sm text-gray-500 mt-0.5">{item.product.seller.storeName}</p>
                <p className="text-green-600 font-bold mt-1">
                  {formatPrice(item.product.price)}<span className="text-gray-400 text-sm font-normal">/{item.product.unit}</span>
                </p>

                <div className="flex items-center justify-between mt-3">
                  {/* Qty */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1 || updatingId === item.id}
                      className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center disabled:opacity-40 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock || updatingId === item.id}
                      className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center disabled:opacity-40 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Subtotal & delete */}
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-gray-900">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                    <button
                      onClick={() => handleRemove(item.id)}
                      disabled={updatingId === item.id}
                      className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Ringkasan Pesanan</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal ({items.length} produk)</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Ongkos kirim</span>
                <span className="text-green-600">Dinegosiasikan</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-gray-900">
                <span>Total</span>
                <span className="text-green-600">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              Checkout
              <ArrowRight className="w-5 h-5" />
            </button>

            <Link
              href="/products"
              className="block text-center mt-3 text-sm text-gray-500 hover:text-green-600 transition-colors"
            >
              Lanjut Belanja
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
