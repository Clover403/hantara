'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Upload, X, Plus, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { CATEGORIES, PROVINCES } from '@/lib/utils'
import { getKabupatenByProvince, getKecamatanByProvinceCity } from '@/lib/regions'

const UNITS = ['kg', 'gram', 'ton', 'liter', 'ml', 'ikat', 'buah', 'karung', 'pack', 'box']

export default function NewProductPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([])
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    unit: 'kg',
    stock: '',
    categoryId: '',
    province: '',
    city: '',
    district: '',
    allowDelivery: true,
    allowPickup: false,
  })

  const checkSeller = useCallback(async () => {
    const res = await fetch('/api/user/me?full=true')
    if (res.status === 401) { router.push('/login?next=/products/new'); return }
    if (!res.ok) return
    const data = await res.json()
    if (!data.sellerProfile) {
      toast.error('Kamu harus verifikasi seller terlebih dahulu')
      router.push('/seller/verify')
    }
  }, [router])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories')
      if (res.ok) {
        const data = await res.json()
        setCategories(data)
      } else {
        // Fallback to local categories
        setCategories(CATEGORIES.map((c, i) => ({ id: String(i + 1), name: `${c.icon} ${c.name}`, slug: c.slug })))
      }
    } catch {
      setCategories(CATEGORIES.map((c, i) => ({ id: String(i + 1), name: `${c.icon} ${c.name}`, slug: c.slug })))
    }
  }, [])

  useEffect(() => {
    checkSeller()
    fetchCategories()
  }, [checkSeller, fetchCategories])

  const kabupatenOptions = form.province ? getKabupatenByProvince(form.province) : []
  const kecamatanOptions = form.province && form.city
    ? getKecamatanByProvinceCity(form.province, form.city)
    : []

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    if (images.length + files.length > 5) {
      toast.error('Maksimal 5 foto produk')
      return
    }
    setUploadingImages(true)
    try {
      const uploaded: string[] = []
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('bucket', 'products')
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        if (!res.ok) throw new Error('Upload gagal')
        const { url } = await res.json()
        uploaded.push(url)
      }
      setImages(prev => [...prev, ...uploaded])
      toast.success(`${uploaded.length} foto berhasil diunggah`)
    } catch {
      toast.error('Gagal mengunggah foto')
    } finally {
      setUploadingImages(false)
    }
  }

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.description || !form.price || !form.stock || !form.categoryId || !form.province || !form.city || !form.district) {
      toast.error('Lengkapi semua field yang wajib')
      return
    }
    if (!form.allowDelivery && !form.allowPickup) {
      toast.error('Pilih minimal satu metode pengiriman')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          stock: parseInt(form.stock),
          location: form.district,
          images,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Gagal menambahkan produk')
      }
      await res.json()
      toast.success('Produk berhasil diajukan dan sedang menunggu review admin.')
      router.push('/dashboard/products')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menambahkan produk')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pt-24! pb-16! px-4! max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tambah Produk Baru</h1>
        <p className="text-gray-500 mt-1">Isi informasi produk yang ingin kamu jual</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Foto Produk</h2>
          <div className="flex flex-wrap gap-3">
            {images.map((url, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden group">
                <Image src={url} alt={`Foto ${idx + 1}`} fill className="object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
                {idx === 0 && (
                  <span className="absolute bottom-0 left-0 right-0 bg-green-600 text-white text-xs text-center py-0.5">Utama</span>
                )}
              </div>
            ))}
            {images.length < 5 && (
              <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-green-400 hover:bg-green-50 transition-colors">
                {uploadingImages ? (
                  <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-gray-400 mb-1" />
                    <span className="text-xs text-gray-400">Tambah</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploadingImages}
                />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-3">Maks. 5 foto, format JPG/PNG/WebP, ukuran maks. 5MB</p>
        </div>

        {/* Basic Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Informasi Produk</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nama Produk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="cth: Beras Organik Premium"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              value={form.categoryId}
              onChange={e => setForm(p => ({ ...p, categoryId: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all bg-white"
              required
            >
              <option value="">Pilih kategori</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Deskripsikan produk kamu secara detail..."
              rows={4}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all resize-none"
            />
          </div>
        </div>

        {/* Price & Stock */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Harga & Stok</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Harga (Rp) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={form.price}
                onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                placeholder="15000"
                min="0"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Satuan</label>
              <select
                value={form.unit}
                onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all bg-white"
              >
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Stok <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.stock}
              onChange={e => setForm(p => ({ ...p, stock: e.target.value }))}
              placeholder="100"
              min="0"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all"
              required
            />
          </div>
        </div>

        {/* Location */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Lokasi</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Provinsi <span className="text-red-500">*</span>
            </label>
            <select
              value={form.province}
              onChange={e => setForm(p => ({ ...p, province: e.target.value, city: '', district: '' }))}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all bg-white"
              required
            >
              <option value="">Pilih provinsi</option>
              {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Kabupaten/Kota</label>
            <select
              value={form.city}
              onChange={e => setForm(p => ({ ...p, city: e.target.value, district: '' }))}
              disabled={!form.province}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all bg-white disabled:opacity-60"
              required
            >
              <option value="">Pilih kabupaten/kota</option>
              {kabupatenOptions.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Kecamatan <span className="text-red-500">*</span></label>
            <select
              value={form.district}
              onChange={e => setForm(p => ({ ...p, district: e.target.value }))}
              disabled={!form.province || !form.city}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all bg-white disabled:opacity-60"
              required
            >
              <option value="">Pilih kecamatan</option>
              {kecamatanOptions.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Metode Pengiriman</h2>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.allowDelivery}
              onChange={e => setForm(p => ({ ...p, allowDelivery: e.target.checked }))}
            />
            Dikirim oleh penjual
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.allowPickup}
              onChange={e => setForm(p => ({ ...p, allowPickup: e.target.checked }))}
            />
            Diambil oleh pembeli
          </label>
        </div>

        {/* Submit */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading || uploadingImages}
            className="flex-1 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Tambahkan Produk
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
