'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Loader2, MapPin, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/utils'
import { useRegions } from '@/hooks/useRegions'

declare global {
  interface Window {
    snap?: {
      pay: (token: string, options: {
        onSuccess?: (result: unknown) => void
        onPending?: (result: unknown) => void
        onError?: (result: unknown) => void
        onClose?: () => void
      }) => void
    }
  }
}

type Product = {
  id: string
  name: string
  price: number
  unit: string
  stock: number
  images: { url: string }[]
  seller: { storeName: string }
  allowDelivery: boolean
  allowPickup: boolean
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-24 pb-16 px-4 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-72 rounded-2xl bg-gray-100" />
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  )
}

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const productId = searchParams.get('productId') || ''
  const quantity = Math.max(1, Number(searchParams.get('quantity') || 1))

  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [product, setProduct] = useState<Product | null>(null)

  const [province, setProvince] = useState('')
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')
  const [village, setVillage] = useState('')
  const [addressDetail, setAddressDetail] = useState('')
  const [notes, setNotes] = useState('')

  const {
    provinces, regencies, districts, villages,
    loadingProvinces, loadingRegencies, loadingDistricts, loadingVillages,
    fetchRegencies, fetchDistricts, fetchVillages
  } = useRegions()
  const [shippingMethod, setShippingMethod] = useState<'DELIVERY' | 'PICKUP'>('DELIVERY')

  useEffect(() => {
    if (!productId) {
      toast.error('Produk tidak valid')
      router.push('/products')
      return
    }

    const loadProduct = async () => {
      try {
        const res = await fetch(`/api/products/${productId}`)
        if (!res.ok) throw new Error('Produk tidak ditemukan')
        const data = await res.json() as Product

        setProduct(data)
        if (!data.allowDelivery && data.allowPickup) setShippingMethod('PICKUP')
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Gagal memuat produk')
        router.push('/products')
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [productId, router])

  useEffect(() => {
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
    if (!clientKey) return

    const script = document.createElement('script')
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
    script.setAttribute('data-client-key', clientKey)
    script.async = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])



  const total = useMemo(() => {
    if (!product) return 0
    return product.price * quantity
  }, [product, quantity])

  const buildShippingAddress = () => {
    const pName = province ? province.split('|')[1] : ''
    const cName = city ? city.split('|')[1] : ''
    const dName = district ? district.split('|')[1] : ''
    const vName = village ? village.split('|')[1] : ''
    return [addressDetail, vName, dName, cName, pName].filter(Boolean).join(', ')
  }

  const createOrder = async (paymentStatus: 'PAID' | 'PENDING', midtransOrderId: string) => {
    const shippingAddress = buildShippingAddress()
    const orderRes = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fromBuyNow: true,
        productId,
        quantity,
        shippingAddress,
        shippingMethod,
        notes,
        paymentStatus,
        midtransOrderId,
      }),
    })

    if (!orderRes.ok) {
      const err = await orderRes.json().catch(() => ({ error: 'Gagal membuat pesanan' }))
      throw new Error(err.error || 'Gagal membuat pesanan')
    }

    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(`midtrans:${midtransOrderId}`)
    }
  }

  const handlePay = async () => {
    if (!product) return
    if (!province || !city || !district || !village || !addressDetail) {
      toast.error('Lengkapi alamat checkout terlebih dahulu')
      return
    }
    if (!window.snap) {
      toast.error('Midtrans belum siap. Periksa NEXT_PUBLIC_MIDTRANS_CLIENT_KEY')
      return
    }

    setPaying(true)
    try {
      const tokenRes = await fetch('/api/payments/midtrans/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, quantity, shippingMethod }),
      })

      const tokenData = await tokenRes.json()
      if (!tokenRes.ok) throw new Error(tokenData.error || 'Gagal memulai pembayaran')

      const shippingAddress = buildShippingAddress()
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          `midtrans:${tokenData.midtransOrderId}`,
          JSON.stringify({
            productId: product.id,
            quantity,
            shippingAddress,
            shippingMethod,
            notes,
          })
        )
      }

      window.snap.pay(tokenData.token, {
        onSuccess: async () => {
          try {
            await createOrder('PAID', tokenData.midtransOrderId)
            toast.success('Pembayaran berhasil, pesanan dibuat!')
            router.push('/orders')
          } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal membuat pesanan')
          }
        },
        onPending: async () => {
          try {
            await createOrder('PENDING', tokenData.midtransOrderId)
            toast.success('Pembayaran menunggu konfirmasi. Pesanan sudah dibuat.')
            router.push('/orders')
          } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal membuat pesanan')
          }
        },
        onError: () => {
          toast.error('Pembayaran gagal')
        },
        onClose: () => {
          toast('Popup pembayaran ditutup')
        },
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setPaying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-72 rounded-2xl bg-gray-100" />
        </div>
      </div>
    )
  }

  if (!product) return null

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-5xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-green-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Produk</h2>
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-gray-50 overflow-hidden flex items-center justify-center text-xl">
                {product.images[0]?.url ? <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" /> : '🌿'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 line-clamp-1">{product.name}</p>
                <p className="text-sm text-gray-500">{product.seller.storeName}</p>
                <p className="text-sm text-gray-500">{quantity} {product.unit} × {formatPrice(product.price)}</p>
              </div>
              <p className="font-bold text-green-700">{formatPrice(total)}</p>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
            <h2 className="font-semibold text-gray-900">Alamat Pengiriman</h2>

            <select
              value={province}
              onChange={(e) => { 
                const val = e.target.value
                setProvince(val)
                setCity('')
                setDistrict('')
                setVillage('')
                if (val) fetchRegencies(val.split('|')[0])
              }}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white"
            >
              <option value="">{loadingProvinces ? 'Memuat provinsi...' : 'Pilih provinsi'}</option>
              {provinces.map((p) => <option key={p.id} value={`${p.id}|${p.name}`}>{p.name}</option>)}
            </select>

            <select
              value={city}
              onChange={(e) => { 
                const val = e.target.value
                setCity(val)
                setDistrict('')
                setVillage('')
                if (val) fetchDistricts(val.split('|')[0])
              }}
              disabled={!province || loadingRegencies}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white disabled:opacity-60"
            >
              <option value="">{loadingRegencies ? 'Memuat kabupaten/kota...' : 'Pilih kabupaten/kota'}</option>
              {regencies.map((c) => <option key={c.id} value={`${c.id}|${c.name}`}>{c.name}</option>)}
            </select>

            <select
              value={district}
              onChange={(e) => {
                const val = e.target.value
                setDistrict(val)
                setVillage('')
                if (val) fetchVillages(val.split('|')[0])
              }}
              disabled={!city || loadingDistricts}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white disabled:opacity-60"
            >
              <option value="">{loadingDistricts ? 'Memuat kecamatan...' : 'Pilih kecamatan'}</option>
              {districts.map((d) => <option key={d.id} value={`${d.id}|${d.name}`}>{d.name}</option>)}
            </select>

            <select
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              disabled={!district || loadingVillages}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white disabled:opacity-60"
            >
              <option value="">{loadingVillages ? 'Memuat desa/kelurahan...' : 'Pilih desa/kelurahan'}</option>
              {villages.map((v) => <option key={v.id} value={`${v.id}|${v.name}`}>{v.name}</option>)}
            </select>

            <textarea
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              rows={3}
              placeholder="Detail alamat (nama jalan, nomor rumah, patokan)"
              className="w-full px-4 py-3 rounded-xl border border-gray-200"
            />

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Catatan untuk penjual (opsional)"
              className="w-full px-4 py-3 rounded-xl border border-gray-200"
            />
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <h2 className="font-semibold text-gray-900">Metode Pengiriman</h2>
            {product.allowDelivery && (
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  name="shippingMethod"
                  checked={shippingMethod === 'DELIVERY'}
                  onChange={() => setShippingMethod('DELIVERY')}
                />
                Antar oleh penjual
              </label>
            )}
            {product.allowPickup && (
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  name="shippingMethod"
                  checked={shippingMethod === 'PICKUP'}
                  onChange={() => setShippingMethod('PICKUP')}
                />
                Ambil sendiri
              </label>
            )}
            {!product.allowDelivery && !product.allowPickup && (
              <p className="text-sm text-red-600">Produk ini belum memiliki metode pengiriman aktif.</p>
            )}
          </div>
        </div>

        <div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Ringkasan</h2>
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Pengiriman</span>
                <span>Dihitung di seller</span>
              </div>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-gray-900 mb-4">
              <span>Total</span>
              <span className="text-green-700">{formatPrice(total)}</span>
            </div>

            <button
              onClick={handlePay}
              disabled={paying || (!product.allowDelivery && !product.allowPickup)}
              className="w-full py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Package className="w-4 h-4" />}
              Bayar dengan Midtrans
            </button>

            <p className="text-xs text-gray-400 mt-3 flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 mt-0.5" />
              Midtrans Sandbox digunakan untuk simulasi pembayaran.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
