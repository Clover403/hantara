'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  User, Lock, Camera, Store, Plus, Package, TrendingUp, Eye,
  ChevronRight, Save, Loader2, Leaf,
} from 'lucide-react'
import { useRegions } from '@/hooks/useRegions'
import toast from 'react-hot-toast'

interface UserProfile {
  id: string
  name: string
  email: string
  avatarUrl?: string
  sellerProfile?: {
    id: string
    storeName: string
    type: string
    location: string
    province: string
    city: string
    phone?: string
    description?: string
    _count?: { products: number }
  }
}

type ActiveTab = 'profile' | 'password' | 'seller-form' | 'dashboard'

export default function ProfilePage() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<ActiveTab>('profile')
  const [isSaving, setIsSaving] = useState(false)

  // Profile form
  const [name, setName] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  // Password form
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Seller form
  const [storeName, setStoreName] = useState('')
  const [sellerType, setSellerType] = useState('FARMER')
  const [sellerDesc, setSellerDesc] = useState('')
  const [sellerDistrict, setSellerDistrict] = useState('')
  const [sellerProvince, setSellerProvince] = useState('')
  const [sellerCity, setSellerCity] = useState('')
  const [sellerVillage, setSellerVillage] = useState('')
  const [sellerPhone, setSellerPhone] = useState('')

  const {
    provinces, regencies, districts, villages,
    loadingProvinces, loadingRegencies, loadingDistricts, loadingVillages,
    fetchRegencies, fetchDistricts, fetchVillages
  } = useRegions()

  useEffect(() => {
    const loadUser = async () => {
      setIsLoading(true)
      const res = await fetch('/api/user/me?full=true')
      if (res.ok) {
        const data = await res.json()
        setUser(data)
        setName(data.name)
        if (data.sellerProfile) {
          setStoreName(data.sellerProfile.storeName)
          setSellerType(data.sellerProfile.type)
          setSellerDesc(data.sellerProfile.description || '')
          setSellerDistrict(data.sellerProfile.location)
          setSellerProvince(data.sellerProfile.province)
          setSellerCity(data.sellerProfile.city)
          setSellerVillage('')
          setSellerPhone(data.sellerProfile.phone || '')
        }
      } else {
        router.push('/login')
      }
      setIsLoading(false)
    }
    loadUser()
  }, [])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  const handleSaveProfile = async () => {
    if (!name.trim()) return toast.error('Nama tidak boleh kosong')
    setIsSaving(true)
    try {
      let avatarUrl = user?.avatarUrl

      if (avatarFile) {
        const formData = new FormData()
        formData.append('file', avatarFile)
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json()
          avatarUrl = uploadData.url
        }
      }

      const res = await fetch('/api/user/update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, avatarUrl }),
      })
      if (res.ok) {
        toast.success('Profil berhasil diperbarui!')
        const data = await res.json()
        setUser((prev) => prev ? { ...prev, name: data.name, avatarUrl: data.avatarUrl } : null)
      } else toast.error('Gagal memperbarui profil')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setIsSaving(false) }
  }

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) return toast.error('Lengkapi semua field')
    if (newPassword.length < 8) return toast.error('Password minimal 8 karakter')
    if (newPassword !== confirmPassword) return toast.error('Password tidak cocok')
    setIsSaving(true)
    try {
      const res = await fetch('/api/user/update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
      })
      if (res.ok) {
        toast.success('Password berhasil diubah!')
        setNewPassword(''); setConfirmPassword('')
      } else {
        const err = await res.json()
        toast.error(err.error || 'Gagal mengubah password')
      }
    } catch { toast.error('Terjadi kesalahan') }
    finally { setIsSaving(false) }
  }

  const handleBecomeSeller = async () => {
    if (!storeName || !sellerProvince || !sellerCity || !sellerDistrict || !sellerVillage) {
      return toast.error('Lengkapi semua field yang diperlukan')
    }
    setIsSaving(true)
    try {
      const pName = sellerProvince.split('|')[1] || sellerProvince
      const cName = sellerCity.split('|')[1] || sellerCity
      const dName = sellerDistrict.split('|')[1] || sellerDistrict
      const vName = sellerVillage.split('|')[1] || sellerVillage
      const fullLocation = [vName, dName].filter(Boolean).join(', ')

      const res = await fetch('/api/sellers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeName, type: sellerType, description: sellerDesc, location: fullLocation, province: pName, city: cName, phone: sellerPhone }),
      })
      if (res.ok) {
        const data = await res.json()
        toast.success('Selamat! Kamu sudah menjadi penjual 🎉')
        setUser((prev) => prev ? { ...prev, sellerProfile: data } : null)
        setActiveTab('dashboard')
      } else {
        const err = await res.json()
        toast.error(err.message || 'Gagal mendaftar sebagai penjual')
      }
    } catch { toast.error('Terjadi kesalahan') }
    finally { setIsSaving(false) }
  }

  if (isLoading) {
    return (
      <div className="pt-16! min-h-screen bg-[#f8faf8] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="pt-16! min-h-screen bg-[#f8faf8]">
      {/* Header */}
      <div className="bg-green-gradient py-10!">
        <div className="max-w-4xl mx-auto px-4! sm:px-6!">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* Avatar */}
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-green-100 border-4 border-white/30 shadow-lg">
                {(avatarPreview || user.avatarUrl) ? (
                  <img src={avatarPreview || user.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-green-700">{user.name.charAt(0).toUpperCase()}</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md border border-green-100 hover:bg-green-50 transition-colors"
              >
                <Camera className="w-3.5 h-3.5 text-green-600" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>

            <div className="text-center sm:text-left">
              <h1 className="text-xl font-bold text-white">{user.name}</h1>
              <p className="text-green-200 text-sm">{user.email}</p>
              {user.sellerProfile && (
                <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 bg-white/15 rounded-full text-xs text-white border border-white/20">
                  <Store className="w-3 h-3" />
                  {user.sellerProfile.type === 'FARMER' ? 'Petani' : user.sellerProfile.type === 'FERTILIZER_SELLER' ? 'Penjual Pupuk' : user.sellerProfile.type === 'LIVESTOCK_BREEDER' ? 'Peternak' : 'Penjual'} · {user.sellerProfile.storeName}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4! sm:px-6! py-8!">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar tabs */}
          <aside className="md:col-span-1">
            <div className="bg-white rounded-2xl border border-green-100 overflow-hidden shadow-sm">
              <nav>
                {[
                  { id: 'profile', icon: <User className="w-4 h-4" />, label: 'Profil' },
                  { id: 'password', icon: <Lock className="w-4 h-4" />, label: 'Password' },
                  ...(user.sellerProfile
                    ? [
                        { id: 'dashboard', icon: <TrendingUp className="w-4 h-4" />, label: 'Dashboard Penjual' },
                      ]
                    : [
                        { id: 'seller-form', icon: <Store className="w-4 h-4" />, label: 'Mulai Berjualan' },
                      ]),
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as ActiveTab)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-colors border-b border-green-50 last:border-0 ${activeTab === tab.id ? 'text-green-700 bg-green-50' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    <span className={activeTab === tab.id ? 'text-green-600' : 'text-gray-400'}>{tab.icon}</span>
                    {tab.label}
                    <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${activeTab === tab.id ? 'text-green-600' : 'text-gray-300'}`} />
                  </button>
                ))}
              </nav>
            </div>

            {user.sellerProfile && (
              <button
                onClick={() => router.push('/products/new')}
                className="mt-3 w-full flex items-center justify-center gap-2 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors text-sm shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Tambah Produk
              </button>
            )}
          </aside>

          {/* Main content */}
          <div className="md:col-span-3">
            <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-6">Informasi Profil</h2>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Lengkap</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                      <input
                        type="email"
                        value={user.email}
                        disabled
                        className="w-full px-4 py-3 rounded-xl border border-gray-100 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-400 mt-1">Email tidak dapat diubah</p>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={handleSaveProfile}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-60 text-sm"
                      >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Simpan Perubahan
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Password Tab */}
              {activeTab === 'password' && (
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-6">Ubah Password</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Password Baru</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min. 8 karakter"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Konfirmasi Password Baru</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ulangi password baru"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={handleChangePassword}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-60 text-sm"
                      >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                        Ubah Password
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Seller form tab */}
              {activeTab === 'seller-form' && !user.sellerProfile && (
                <div>
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center"><Store className="w-5 h-5 text-green-600" /></div>
                      <h2 className="text-lg font-bold text-gray-900">Daftarkan Toko</h2>
                    </div>
                    <p className="text-sm text-gray-500">Lengkapi informasi berikut untuk mulai berjualan di Hantara.</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Toko / Usaha *</label>
                      <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Contoh: Tani Pak Budi" className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipe Penjual *</label>
                      <select value={sellerType} onChange={(e) => setSellerType(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                        <option value="FARMER">🧑‍🌾 Petani</option>
                        <option value="FERTILIZER_SELLER">🌱 Penjual Pupuk & Saprotan</option>
                        <option value="LIVESTOCK_BREEDER">🐄 Peternak</option>
                        <option value="OTHER">🏪 Lainnya</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi Toko</label>
                      <textarea value={sellerDesc} onChange={(e) => setSellerDesc(e.target.value)} placeholder="Ceritakan tentang toko atau usaha kamu..." rows={3} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Provinsi *</label>
                        <select value={sellerProvince} onChange={(e) => { 
                          const val = e.target.value
                          setSellerProvince(val)
                          setSellerCity('')
                          setSellerDistrict('')
                          setSellerVillage('')
                          if (val) fetchRegencies(val.split('|')[0])
                        }} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                          <option value="">{loadingProvinces ? 'Memuat...' : 'Pilih Provinsi'}</option>
                          {provinces.map((p) => <option key={p.id} value={`${p.id}|${p.name}`}>{p.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Kota/Kabupaten *</label>
                        <select value={sellerCity} onChange={(e) => { 
                          const val = e.target.value
                          setSellerCity(val)
                          setSellerDistrict('')
                          setSellerVillage('')
                          if (val) fetchDistricts(val.split('|')[0])
                        }} disabled={!sellerProvince || loadingRegencies} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-60 bg-white">
                          <option value="">{loadingRegencies ? 'Memuat...' : 'Pilih kabupaten/kota'}</option>
                          {regencies.map((city) => <option key={city.id} value={`${city.id}|${city.name}`}>{city.name}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Kecamatan *</label>
                        <select value={sellerDistrict} onChange={(e) => {
                          const val = e.target.value
                          setSellerDistrict(val)
                          setSellerVillage('')
                          if(val) fetchVillages(val.split('|')[0])
                        }} disabled={!sellerCity || loadingDistricts} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-60 bg-white">
                          <option value="">{loadingDistricts ? 'Memuat...' : 'Pilih kecamatan'}</option>
                          {districts.map((district) => <option key={district.id} value={`${district.id}|${district.name}`}>{district.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Desa/Kelurahan *</label>
                        <select value={sellerVillage} onChange={(e) => setSellerVillage(e.target.value)} disabled={!sellerDistrict || loadingVillages} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-60 bg-white">
                          <option value="">{loadingVillages ? 'Memuat...' : 'Pilih desa/kel'}</option>
                          {villages.map((village) => <option key={village.id} value={`${village.id}|${village.name}`}>{village.name}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Nomor WhatsApp</label>
                      <input type="tel" value={sellerPhone} onChange={(e) => setSellerPhone(e.target.value)} placeholder="08xx-xxxx-xxxx" className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={handleBecomeSeller}
                        disabled={isSaving}
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-60"
                      >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Leaf className="w-4 h-4" />}
                        Mulai Berjualan Sekarang
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Dashboard tab */}
              {activeTab === 'dashboard' && user.sellerProfile && (
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-6">Dashboard Penjual</h2>

                  {/* Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                    {[
                      { label: 'Total Produk', value: user.sellerProfile._count?.products || 0, icon: <Package className="w-5 h-5" />, color: 'bg-green-50 text-green-600' },
                      { label: 'Total Produk', value: user.sellerProfile._count?.products || 0, icon: <TrendingUp className="w-5 h-5" />, color: 'bg-blue-50 text-blue-600' },
                    ].map((stat) => (
                      <div key={stat.label} className="p-4 bg-[#f8faf8] rounded-xl border border-green-100">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${stat.color}`}>{stat.icon}</div>
                        <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Quick actions */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-gray-700 text-sm">Kelola Toko</h3>
                    {[
                      { label: 'Lihat & Kelola Produk', icon: <Package className="w-4 h-4" />, href: '/dashboard/products' },
                      { label: 'Pesanan Masuk', icon: <TrendingUp className="w-4 h-4" />, href: '/dashboard/orders' },
                    ].map((action) => (
                      <button
                        key={action.label}
                        onClick={() => router.push(action.href)}
                        className="w-full flex items-center gap-3 px-4 py-3.5 bg-[#f8faf8] hover:bg-green-50 rounded-xl border border-green-100 hover:border-green-200 transition-all text-sm font-medium text-gray-700 hover:text-green-700"
                      >
                        <span className="text-green-500">{action.icon}</span>
                        {action.label}
                        <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
                      </button>
                    ))}
                  </div>

                  {/* Store info */}
                  <div className="mt-6 pt-6 border-t border-green-50">
                    <h3 className="font-semibold text-gray-700 text-sm mb-3">Info Toko</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-gray-500">Nama Toko</span><span className="font-medium text-gray-800">{user.sellerProfile.storeName}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Tipe</span><span className="font-medium text-gray-800">{user.sellerProfile.type === 'FARMER' ? 'Petani' : user.sellerProfile.type === 'FERTILIZER_SELLER' ? 'Penjual Pupuk' : user.sellerProfile.type === 'LIVESTOCK_BREEDER' ? 'Peternak' : 'Penjual'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Lokasi</span><span className="font-medium text-gray-800">{user.sellerProfile.city}, {user.sellerProfile.province}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
