'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Upload, CheckCircle, Clock, XCircle, Leaf, MapPin, Phone,
  Store, Camera, FileText, Shield, AlertCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { PROVINCES } from '@/lib/utils'
import { getKabupatenByProvince, getKecamatanByProvinceCity } from '@/lib/regions'

const SELLER_TYPES = [
  { value: 'FARMER', label: '🌾 Petani' },
  { value: 'FERTILIZER_SELLER', label: '🌱 Penjual Pupuk' },
  { value: 'LIVESTOCK_BREEDER', label: '🐄 Peternak' },
  { value: 'OTHER', label: '🏪 Lainnya' },
]

interface VerificationStatus {
  id: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  storeName: string
  adminNote?: string
  createdAt: string
}

export default function SellerVerifyPage() {
  const router = useRouter()
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadingKtp, setUploadingKtp] = useState(false)
  const [uploadingFarm, setUploadingFarm] = useState(false)
  const [ktpUrl, setKtpUrl] = useState('')
  const [farmUrl, setFarmUrl] = useState('')

  const [form, setForm] = useState({
    storeName: '',
    type: 'FARMER',
    description: '',
    district: '',
    province: '',
    city: '',
    phone: '',
  })

  const kabupatenOptions = form.province ? getKabupatenByProvince(form.province) : []
  const kecamatanOptions = form.province && form.city
    ? getKecamatanByProvinceCity(form.province, form.city)
    : []

  const checkStatus = useCallback(async () => {
    const res = await fetch('/api/user/me')
    if (!res.ok) {
      router.push('/login?next=/seller/verify')
      return
    }
    const userData = await res.json()
    if (userData.isSeller) {
      toast.success('Kamu sudah menjadi seller!')
      router.push('/dashboard')
      return
    }

    // Check verification status
    const vRes = await fetch('/api/seller/verify')
    if (vRes.ok) {
      const vData = await vRes.json()
      setVerificationStatus(vData)
    }
    setIsLoading(false)
  }, [router])

  useEffect(() => {
    checkStatus()
  }, [checkStatus])

  const handleImageUpload = async (
    file: File,
    setUploading: (v: boolean) => void,
    setUrl: (v: string) => void,
    type: 'ktp' | 'farm'
  ) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB')
      return
    }
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('bucket', 'verifications')
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (!res.ok) throw new Error('Upload gagal')
      const { url } = await res.json()
      setUrl(url)
      toast.success(`Foto ${type === 'ktp' ? 'KTP' : 'ladang'} berhasil diunggah`)
    } catch {
      toast.error('Gagal mengunggah foto')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.storeName || !form.province || !form.city || !form.district) {
      toast.error('Lengkapi semua field wajib')
      return
    }
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/seller/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, location: form.district, ktpUrl, farmUrl, mockAutoApprove: false }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Gagal mengajukan verifikasi')
        return
      }
      toast.success('Pengajuan verifikasi berhasil dikirim. Tunggu review admin ya!')
      if (data.verification) {
        setVerificationStatus(data.verification)
      }
      router.push('/notifications')
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf8] pt-16">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    )
  }

  if (verificationStatus) {
    return (
      <div className="min-h-screen bg-[#f8faf8] pt-20 pb-12">
        <div className="max-w-xl mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-8 text-center">
            {verificationStatus.status === 'PENDING' && (
              <>
                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-10 h-10 text-yellow-500" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Sedang Ditinjau</h1>
                <p className="text-gray-600 mb-4">
                  Pengajuan <strong>{verificationStatus.storeName}</strong> sedang dalam proses peninjauan oleh tim admin kami.
                  Proses ini memakan waktu 1–3 hari kerja.
                </p>
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-left">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-semibold mb-1">Yang sedang kami periksa:</p>
                      <ul className="space-y-1 list-disc list-inside">
                        <li>Keaslian foto KTP</li>
                        <li>Foto ladang/toko</li>
                        <li>Kelengkapan data toko</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/')}
                  className="mt-6 px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors"
                >
                  Kembali ke Beranda
                </button>
              </>
            )}

            {verificationStatus.status === 'APPROVED' && (
              <>
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Disetujui!</h1>
                <p className="text-gray-600 mb-4">Selamat! Pengajuan kamu telah disetujui. Sekarang kamu bisa mulai berjualan.</p>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="mt-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors"
                >
                  Ke Dashboard Penjual
                </button>
              </>
            )}

            {verificationStatus.status === 'REJECTED' && (
              <>
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <XCircle className="w-10 h-10 text-red-500" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Pengajuan Ditolak</h1>
                <p className="text-gray-600 mb-4">Maaf, pengajuan kamu tidak disetujui.</p>
                {verificationStatus.adminNote && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-left mb-4">
                    <p className="text-sm font-semibold text-red-800 mb-1">Catatan Admin:</p>
                    <p className="text-sm text-red-700">{verificationStatus.adminNote}</p>
                  </div>
                )}
                <button
                  onClick={() => setVerificationStatus(null)}
                  className="mt-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors"
                >
                  Ajukan Ulang
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8faf8] pt-20 pb-16">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Daftar Jadi Seller</h1>
          <p className="text-gray-600 mt-2">
            Lengkapi data toko dan verifikasi identitas untuk mulai berjualan di Hantara
          </p>
        </div>

        {/* Steps info */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { step: '1', title: 'Isi Data Toko', icon: Store },
            { step: '2', title: 'Unggah Dokumen', icon: Camera },
            { step: '3', title: 'Tunggu Persetujuan', icon: CheckCircle },
          ].map(({ step, title, icon: Icon }) => (
            <div key={step} className="bg-white rounded-xl border border-green-100 p-4 text-center">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">{step}</div>
              <Icon className="w-5 h-5 text-green-600 mx-auto mb-1" />
              <p className="text-xs font-medium text-gray-700">{title}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Store Info */}
          <div className="bg-white rounded-2xl border border-green-100 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Store className="w-5 h-5 text-green-600" />
              Informasi Toko
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Toko *</label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={e => setForm({ ...form, storeName: e.target.value })}
                  placeholder="Nama toko atau usaha kamu"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jenis Usaha *</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {SELLER_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi Toko</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Ceritakan tentang toko dan produkmu..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="bg-white rounded-2xl border border-green-100 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-600" />
              Lokasi
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Provinsi *</label>
                  <select
                    value={form.province}
                    onChange={e => setForm({ ...form, province: e.target.value, city: '', district: '' })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="">Pilih Provinsi</option>
                    {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Kota/Kabupaten *</label>
                  <select
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value, district: '' })}
                    disabled={!form.province}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-60 bg-white"
                    required
                  >
                    <option value="">Pilih kabupaten/kota</option>
                    {kabupatenOptions.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Kecamatan *</label>
                <select
                  value={form.district}
                  onChange={e => setForm({ ...form, district: e.target.value })}
                  disabled={!form.province || !form.city}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-60 bg-white"
                  required
                >
                  <option value="">Pilih kecamatan</option>
                  {kecamatanOptions.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <Phone className="w-3.5 h-3.5" /> Nomor Telepon
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-2xl border border-green-100 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-600" />
              Dokumen Verifikasi
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Foto dokumen digunakan untuk verifikasi identitas dan keabsahan usaha kamu.
            </p>

            <div className="space-y-4">
              {/* KTP Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Foto KTP *
                </label>
                {ktpUrl ? (
                  <div className="relative">
                    <img src={ktpUrl} alt="KTP" className="w-full h-40 object-cover rounded-xl border border-green-200" />
                    <button
                      type="button"
                      onClick={() => setKtpUrl('')}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    >✕</button>
                    <div className="absolute bottom-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Berhasil diunggah
                    </div>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-green-400 hover:bg-green-50 transition-all">
                    {uploadingKtp ? (
                      <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full" />
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm font-medium text-gray-600">Klik untuk upload foto KTP</p>
                        <p className="text-xs text-gray-400 mt-1">JPEG, PNG, WebP (maks 5MB)</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) handleImageUpload(file, setUploadingKtp, setKtpUrl, 'ktp')
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Farm/Store Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Foto Ladang / Toko *
                </label>
                {farmUrl ? (
                  <div className="relative">
                    <img src={farmUrl} alt="Ladang" className="w-full h-40 object-cover rounded-xl border border-green-200" />
                    <button
                      type="button"
                      onClick={() => setFarmUrl('')}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    >✕</button>
                    <div className="absolute bottom-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Berhasil diunggah
                    </div>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-green-400 hover:bg-green-50 transition-all">
                    {uploadingFarm ? (
                      <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full" />
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm font-medium text-gray-600">Klik untuk upload foto ladang/toko</p>
                        <p className="text-xs text-gray-400 mt-1">JPEG, PNG, WebP (maks 5MB)</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) handleImageUpload(file, setUploadingFarm, setFarmUrl, 'farm')
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Leaf className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Proses Verifikasi</p>
                <p>Tim kami akan meninjau pengajuan dalam <strong>1–3 hari kerja</strong>. Kamu akan mendapatkan notifikasi setelah proses selesai.</p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-all shadow-sm disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Mengajukan Verifikasi...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Lanjut (Mock Verifikasi)
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
