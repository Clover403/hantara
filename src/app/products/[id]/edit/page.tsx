'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { Upload, X, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRegions } from '@/hooks/useRegions'

const UNITS = ['kg', 'gram', 'ton', 'liter', 'ml', 'ikat', 'buah', 'karung', 'pack', 'box']

type Category = { id: string; name: string; slug: string }

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [categories, setCategories] = useState<Category[]>([])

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
    village: '',
    location: '',
    isActive: true,
    allowDelivery: true,
    allowPickup: false,
  })

  const loadCategories = useCallback(async () => {
    const res = await fetch('/api/categories')
    if (res.ok) {
      const data = await res.json()
      setCategories(data)
    }
  }, [])

  const loadProduct = useCallback(async () => {
    const res = await fetch(`/api/products/${id}`)
    if (!res.ok) {
      toast.error('Produk tidak ditemukan')
      router.push('/dashboard/products')
      return
    }

    const data = await res.json()
    const me = await fetch('/api/user/me?full=true')
    if (!me.ok) {
      router.push('/login?next=/dashboard/products')
      return
    }

    const meData = await me.json()
    if (!meData.sellerProfile || meData.sellerProfile.id !== data.sellerId) {
      toast.error('Kamu tidak memiliki akses untuk edit produk ini')
      router.push('/dashboard/products')
      return
    }

    const locParts = (data.location || '').split(',').map((s: string) => s.trim())
    const vName = locParts.length > 1 ? locParts[0] : ''
    const dName = locParts.length > 1 ? locParts[1] : locParts[0]

    setForm({
      name: data.name || '',
      description: data.description || '',
      price: String(data.price || ''),
      unit: data.unit || 'kg',
      stock: String(data.stock || ''),
      categoryId: data.categoryId || '',
      province: data.province || '',
      city: data.city || '',
      district: dName || '',
      village: vName || '',
      location: data.location || '',
      isActive: !!data.isActive,
      allowDelivery: typeof data.allowDelivery === 'boolean' ? data.allowDelivery : true,
      allowPickup: typeof data.allowPickup === 'boolean' ? data.allowPickup : false,
    })
    setImages((data.images || []).map((img: { url: string }) => img.url))
  }, [id, router])

  useEffect(() => {
    const init = async () => {
      setLoadingData(true)
      await Promise.all([loadCategories(), loadProduct()])
      setLoadingData(false)
    }
    init()
  }, [loadCategories, loadProduct])

  const {
    provinces, regencies, districts, villages,
    loadingProvinces, loadingRegencies, loadingDistricts, loadingVillages,
    fetchRegencies, fetchDistricts, fetchVillages
  } = useRegions()

  useEffect(() => {
    if (provinces.length > 0 && form.province && !form.province.includes('|')) {
      const match = provinces.find(p => p.name === form.province)
      if (match) {
        setForm(f => ({ ...f, province: `${match.id}|${match.name}` }))
        fetchRegencies(match.id)
      }
    }
  }, [provinces, form.province])

  useEffect(() => {
    if (regencies.length > 0 && form.city && !form.city.includes('|')) {
      const match = regencies.find(r => r.name === form.city)
      if (match) {
        setForm(f => ({ ...f, city: `${match.id}|${match.name}` }))
        fetchDistricts(match.id)
      }
    }
  }, [regencies, form.city])

  useEffect(() => {
    if (districts.length > 0 && form.district && !form.district.includes('|')) {
      const match = districts.find(d => d.name === form.district)
      if (match) {
        setForm(f => ({ ...f, district: `${match.id}|${match.name}` }))
        fetchVillages(match.id)
      }
    }
  }, [districts, form.district])

  useEffect(() => {
    if (villages.length > 0 && form.village && !form.village.includes('|')) {
      const match = villages.find(v => v.name === form.village)
      if (match) setForm(f => ({ ...f, village: `${match.id}|${match.name}` }))
    }
  }, [villages, form.village])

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
      setImages((prev) => [...prev, ...uploaded])
      toast.success(`${uploaded.length} foto berhasil diunggah`)
    } catch {
      toast.error('Gagal mengunggah foto')
    } finally {
      setUploadingImages(false)
    }
  }

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.description || !form.price || !form.stock || !form.categoryId || !form.province || !form.city || !form.district || !form.village) {
      toast.error('Lengkapi semua field wajib')
      return
    }
    if (!form.allowDelivery && !form.allowPickup) {
      toast.error('Pilih minimal satu metode pengiriman')
      return
    }

    setLoading(true)
    try {
      const pName = form.province.split('|')[1] || form.province
      const cName = form.city.split('|')[1] || form.city
      const dName = form.district.split('|')[1] || form.district
      const vName = form.village.split('|')[1] || form.village
      const fullLocation = [vName, dName].filter(Boolean).join(', ')

      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          province: pName,
          city: cName,
          district: dName,
          village: vName,
          price: Number(form.price),
          stock: Number(form.stock),
          location: fullLocation,
          images,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Gagal memperbarui produk')
        return
      }

      toast.success('Produk berhasil diperbarui')
      router.push('/dashboard/products')
      router.refresh()
    } catch {
      toast.error('Terjadi kesalahan saat memperbarui produk')
    } finally {
      setLoading(false)
    }
  }

  if (loadingData) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 max-w-3xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-12 bg-gray-100 rounded-2xl" />
          <div className="h-72 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Edit Produk</h1>
        <p className="text-gray-500 mt-1">Perbarui data produk sesuai kebutuhan</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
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
              </div>
            ))}

            {images.length < 5 && (
              <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-green-400 hover:bg-green-50 transition-colors">
                {uploadingImages ? (
                  <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Upload className="w-5 h-5 text-gray-400" />
                )}
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploadingImages} />
              </label>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Informasi Produk</h2>

          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Nama produk"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200"
            required
          />

          <select
            value={form.categoryId}
            onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white"
            required
          >
            <option value="">Pilih kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <textarea
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={4}
            placeholder="Deskripsi"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200"
            required
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Harga, Stok, Lokasi</h2>

          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              placeholder="Harga"
              min="0"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200"
              required
            />
            <select
              value={form.unit}
              onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          <input
            type="number"
            value={form.stock}
            onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
            placeholder="Stok"
            min="0"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200"
            required
          />

          <select
            value={form.province}
            onChange={(e) => { 
                const val = e.target.value
                setForm((p) => ({ ...p, province: val, city: '', district: '', village: '' }))
                if (val) fetchRegencies(val.split('|')[0])
            }}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white"
            required
          >
            <option value="">{loadingProvinces ? 'Memuat...' : 'Pilih provinsi'}</option>
            {provinces.map((p) => (
              <option key={p.id} value={`${p.id}|${p.name}`}>{p.name}</option>
            ))}
          </select>

          <select
            value={form.city}
            onChange={(e) => { 
                const val = e.target.value
                setForm((p) => ({ ...p, city: val, district: '', village: '' }))
                if (val) fetchDistricts(val.split('|')[0])
            }}
            disabled={!form.province || loadingRegencies}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white disabled:opacity-60"
            required
          >
            <option value="">{loadingRegencies ? 'Memuat...' : 'Pilih kabupaten/kota'}</option>
            {regencies.map((c) => (
              <option key={c.id} value={`${c.id}|${c.name}`}>{c.name}</option>
            ))}
          </select>

          <select
            value={form.district}
            onChange={(e) => {
                const val = e.target.value
                setForm((p) => ({ ...p, district: val, village: '', location: val }))
                if (val) fetchVillages(val.split('|')[0])
            }}
            disabled={!form.city || loadingDistricts}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white disabled:opacity-60"
            required
          >
            <option value="">{loadingDistricts ? 'Memuat...' : 'Pilih kecamatan'}</option>
            {districts.map((d) => (
              <option key={d.id} value={`${d.id}|${d.name}`}>{d.name}</option>
            ))}
          </select>

          <select
            value={form.village}
            onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
            disabled={!form.district || loadingVillages}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white disabled:opacity-60"
            required
          >
            <option value="">{loadingVillages ? 'Memuat...' : 'Pilih desa/kelurahan'}</option>
            {villages.map((v) => (
              <option key={v.id} value={`${v.id}|${v.name}`}>{v.name}</option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
            />
            Produk aktif
          </label>

          <div className="pt-2 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-2">Metode Pengiriman</p>
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 mr-4">
              <input
                type="checkbox"
                checked={form.allowDelivery}
                onChange={(e) => setForm((p) => ({ ...p, allowDelivery: e.target.checked }))}
              />
              Dikirim oleh penjual
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.allowPickup}
                onChange={(e) => setForm((p) => ({ ...p, allowPickup: e.target.checked }))}
              />
              Diambil oleh pembeli
            </label>
          </div>
        </div>

        <div className="flex gap-4">
          <button type="button" onClick={() => router.back()} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold">
            Batal
          </button>
          <button
            type="submit"
            disabled={loading || uploadingImages}
            className="flex-1 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </div>
  )
}
