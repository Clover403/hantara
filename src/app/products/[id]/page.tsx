'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  MapPin, Star, Package, MessageCircle, ShoppingCart, Share2,
  ChevronLeft, ChevronRight, Store, Phone, Shield, Leaf, ArrowLeft,
} from 'lucide-react'
import { formatPrice, formatRelativeTime } from '@/lib/utils'
import toast from 'react-hot-toast'

interface ProductDetail {
  id: string
  name: string
  description: string
  price: number
  unit: string
  stock: number
  location: string
  city: string
  province: string
  allowDelivery: boolean
  allowPickup: boolean
  isFeatured: boolean
  seller: {
    id: string
    storeName: string
    type: string
    location: string
    city: string
    province: string
    phone?: string
    user: { id: string; name: string; avatarUrl?: string }
  }
  category: { name: string; slug: string; icon?: string }
  images: { url: string; order: number }[]
  createdAt: string
}

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setProduct(data)
        }
      } catch {
        toast.error('Gagal memuat produk')
      } finally {
        setIsLoading(false)
      }
    }
    if (params.id) fetchProduct()
  }, [params.id])

  const handleAddToCart = async () => {
    setIsAddingToCart(true)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product?.id, quantity }),
      })
      if (res.ok) {
        toast.success('Berhasil ditambahkan ke keranjang!')
      } else if (res.status === 401) {
        router.push('/login')
      } else {
        toast.error('Gagal menambahkan ke keranjang')
      }
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setIsAddingToCart(false)
    }
  }

  const handleBuyNow = async () => {
    if (!product) return
    router.push(`/checkout?productId=${product.id}&quantity=${quantity}`)
  }

  const handleAskSeller = async () => {
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerId: product?.seller.id, productId: product?.id }),
      })
      if (res.ok) {
        const data = await res.json()
        router.push(`/chat/${data.id}`)
      } else if (res.status === 401) {
        router.push('/login')
      }
    } catch {
      toast.error('Terjadi kesalahan')
    }
  }

  if (isLoading) {
    return (
      <div className="pt-16 min-h-screen bg-[#f8faf8]">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <div className="h-96 bg-green-50 rounded-2xl" />
              <div className="flex gap-2">
                {[...Array(4)].map((_, i) => <div key={i} className="w-20 h-20 bg-green-50 rounded-xl" />)}
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-100 rounded-lg w-3/4" />
              <div className="h-6 bg-gray-100 rounded-lg w-1/2" />
              <div className="h-32 bg-gray-100 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="pt-16 min-h-screen bg-[#f8faf8] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌿</div>
          <h2 className="text-xl font-bold text-gray-700 mb-2">Produk tidak ditemukan</h2>
          <button onClick={() => router.back()} className="text-green-600 hover:text-green-700 font-medium">
            ← Kembali
          </button>
        </div>
      </div>
    )
  }

  const images = product.images.length > 0
    ? product.images
    : [{ url: '', order: 0 }]

  return (
    <div className="pt-16 min-h-screen bg-[#f8faf8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-green-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Produk
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Image Gallery */}
          <div>
            {/* Main image */}
            <div className="relative h-80 sm:h-96 bg-white rounded-2xl overflow-hidden border border-green-100 mb-4 group shadow-sm">
              {images[activeImage]?.url ? (
                <img
                  src={images[activeImage].url}
                  alt={product.name}
                  className="w-full h-full object-cover product-image-zoom"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-green-50">
                  <Leaf className="w-20 h-20 text-green-200" />
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImage((i) => Math.max(0, i - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => setActiveImage((i) => Math.min(images.length - 1, i + 1))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-700" />
                  </button>
                </>
              )}

              {product.isFeatured && (
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-green-600 text-white text-xs font-semibold rounded-full">
                  Unggulan
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-green-500' : 'border-transparent'}`}
                  >
                    {img.url ? (
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-green-50 flex items-center justify-center">
                        <Leaf className="w-6 h-6 text-green-300" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {/* Category & badges */}
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-100">
                {product.category.icon} {product.category.name}
              </span>
              <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                product.seller.type === 'FARMER'
                  ? 'bg-amber-50 text-amber-700'
                  : product.seller.type === 'FERTILIZER_SELLER'
                  ? 'bg-blue-50 text-blue-700'
                  : product.seller.type === 'LIVESTOCK_BREEDER'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-gray-50 text-gray-700'
              }`}>
                {product.seller.type === 'FARMER'
                  ? '🧑‍🌾 Petani'
                  : product.seller.type === 'FERTILIZER_SELLER'
                  ? '🌱 Penjual Pupuk'
                  : product.seller.type === 'LIVESTOCK_BREEDER'
                  ? '🐄 Peternak'
                  : '🏪 Penjual'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>

            {/* Price */}
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-green-700">{formatPrice(product.price)}</span>
              <span className="text-gray-500">/{product.unit}</span>
            </div>

            {/* Stock */}
            <div className="mt-3 flex items-center gap-2">
              <Package className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">
                Stok: <span className={`font-semibold ${product.stock < 10 ? 'text-orange-500' : 'text-green-600'}`}>{product.stock} {product.unit}</span>
              </span>
              {product.stock < 10 && product.stock > 0 && (
                <span className="text-xs text-orange-500 font-medium bg-orange-50 px-2 py-0.5 rounded-full">Segera habis!</span>
              )}
            </div>

            {/* Location */}
            <div className="mt-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-green-500" />
              <span className="text-sm text-gray-600">{product.city}, {product.province}</span>
            </div>

            {/* Description */}
            <div className="mt-5 pt-5 border-t border-green-50">
              <h3 className="font-semibold text-gray-800 mb-2">Deskripsi Produk</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
            </div>

            {/* Quantity */}
            <div className="mt-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600 hover:border-green-400 hover:text-green-600 transition-colors font-bold"
                >
                  −
                </button>
                <span className="w-12 text-center font-semibold text-gray-800">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600 hover:border-green-400 hover:text-green-600 transition-colors font-bold"
                >
                  +
                </button>
                <span className="text-sm text-gray-400">Maks. {product.stock} {product.unit}</span>
              </div>
            </div>

            {/* Total */}
            <div className="mt-4 p-3 bg-green-50 rounded-xl border border-green-100">
              <span className="text-sm text-gray-600">Total: </span>
              <span className="font-bold text-green-700 text-lg">{formatPrice(product.price * quantity)}</span>
            </div>

            {/* CTAs */}
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart || product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-green-50 hover:bg-green-100 text-green-700 font-semibold rounded-xl border border-green-200 hover:border-green-300 transition-all disabled:opacity-50"
              >
                <ShoppingCart className="w-5 h-5" />
                {product.stock === 0 ? 'Stok Habis' : 'Keranjang'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-all shadow-sm disabled:opacity-50"
              >
                Beli Sekarang
              </button>
            </div>

            <div className="mt-3 text-xs text-gray-500">
              Metode pengiriman tersedia:{' '}
              {product.allowDelivery && product.allowPickup
                ? 'Diantar / Ambil sendiri'
                : product.allowDelivery
                ? 'Diantar oleh penjual'
                : 'Ambil sendiri'}
            </div>

            <button
              onClick={handleAskSeller}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 border border-green-300 text-green-700 font-semibold rounded-xl hover:bg-green-50 transition-all text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Tanya Penjual
            </button>

            {/* Seller card */}
            <div className="mt-6 p-4 bg-white rounded-2xl border border-green-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Store className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 text-sm">{product.seller.storeName}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-gray-400" />
                    <p className="text-xs text-gray-500">{product.seller.city}, {product.seller.province}</p>
                  </div>
                </div>
                <button
                  onClick={handleAskSeller}
                  className="px-3 py-1.5 bg-green-50 text-green-700 text-xs font-semibold rounded-lg border border-green-200 hover:bg-green-100 transition-colors"
                >
                  Chat
                </button>
              </div>
            </div>

            {/* Trust badges */}
            <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-green-500" />Transaksi Aman</div>
              <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-green-500" />Terpercaya</div>
              <div className="flex items-center gap-1"><Leaf className="w-3.5 h-3.5 text-green-500" />Produk Segar</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
