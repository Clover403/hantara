'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import Image from 'next/image'
import { useSearchParams, useRouter } from 'next/navigation'
import { Search, SlidersHorizontal, MapPin, X, ChevronDown, ChevronRight } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import { CATEGORIES } from '@/lib/utils'
import { useRegions } from '@/hooks/useRegions'

interface Product {
  id: string
  name: string
  price: number
  unit: string
  location: string
  city: string
  province: string
  seller: { storeName: string; type: string }
  images: { url: string }[]
  isFeatured: boolean
  category: { name: string; slug: string }
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'price_asc', label: 'Harga Terendah' },
  { value: 'price_desc', label: 'Harga Tertinggi' },
  { value: 'popular', label: 'Paling Populer' },
]

function ProductsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [province, setProvince] = useState(searchParams.get('province') || '')
  const [city, setCity] = useState(searchParams.get('city') || '')
  const [district, setDistrict] = useState(searchParams.get('district') || '')
  const [sellerType, setSellerType] = useState(searchParams.get('sellerType') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest')
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [page, setPage] = useState(1)

  const fetchProducts = useCallback(async () => {
    setIsLoading(true)
    const params = new URLSearchParams({
      q: search, category, province, city, district, sellerType, sort, minPrice, maxPrice,
      page: String(page), limit: '12',
    })
    try {
      const res = await fetch(`/api/products?${params}`)
      const data = await res.json()
      setProducts(data.products || [])
      setTotalCount(data.total || 0)
    } catch {
      setProducts([])
    } finally {
      setIsLoading(false)
    }
  }, [search, category, province, city, district, sellerType, sort, minPrice, maxPrice, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchProducts()
  }

  const clearFilters = () => {
    setCategory(''); setProvince(''); setCity(''); setDistrict(''); setSellerType('')
    setMinPrice(''); setMaxPrice(''); setPage(1)
  }

  const {
    provinces, regencies, districts,
    loadingProvinces, loadingRegencies, loadingDistricts,
    fetchRegencies, fetchDistricts
  } = useRegions()

  useEffect(() => {
    if (provinces.length > 0 && province) {
      const match = provinces.find(p => p.name === province)
      if (match) fetchRegencies(match.id)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provinces, province])

  useEffect(() => {
    if (regencies.length > 0 && city) {
      const match = regencies.find(c => c.name === city)
      if (match) fetchDistricts(match.id)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regencies, city])

  const hasActiveFilters = category || province || city || district || sellerType || minPrice || maxPrice

  return (
    <div className="bg-[#FAFAF8] min-h-screen font-sans tracking-tight">

      {/* ── BANNER HERO ── matches homepage style */}
      <section className="relative h-[60vh] min-h-[420px] w-full overflow-hidden flex items-end">
        {/* Background image */}
        <Image
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=2400"
          alt="Pasar Hantara"
          fill
          priority
          className="object-cover"
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent" />

        {/* Badge — top left */}
        <div className="absolute top-28 left-8 lg:left-16 z-20">
          <div className="inline-flex items-center gap-2 border border-white/25 backdrop-blur-sm rounded-full px-4 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-white/80 uppercase tracking-[0.25em] font-medium">
              Hantara Marketplace
            </span>
          </div>
        </div>

        {/* Bottom content: headline + search */}
        <div className="relative z-10 w-full max-w-[95%] mx-auto px-6 md:px-10 pb-14">
          <div className="max-w-2xl">
            <h1 className="text-5xl lg:text-7xl font-extralight text-white leading-[0.95] tracking-tighter mb-6">
              Temukan <br />
              <span className="text-emerald-400 font-light">Produk Segar.</span>
            </h1>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari produk, petani, atau lokasi..."
                className="w-full pl-12 pr-28 py-4 rounded-full bg-white/95 backdrop-blur-md text-stone-800 placeholder:text-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 shadow-xl"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2 bg-emerald-500 text-white text-xs font-bold uppercase tracking-widest rounded-full hover:bg-emerald-400 transition-all"
              >
                Cari
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ── CATEGORY CHIPS ── */}
<section className="bg-[#FAFAF8] mt-10 border-b border-stone-100">
  <div className="max-w-[95%] mx-auto px-6 md:px-10 py-4">

    {/* Mobile: wrap 2 baris, Desktop: scroll horizontal */}
    <div className="hidden md:block relative">
      {/* Fade kanan — indikasi ada lebih */}
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#FAFAF8] to-transparent z-10 pointer-events-none" />
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
        <button
          onClick={() => setCategory('')}
          className={`shrink-0 px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
            !category ? 'bg-emerald-600 text-white' : 'bg-white text-stone-500 border border-stone-200 hover:border-stone-300'
          }`}
        >
          Semua
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => setCategory(category === cat.slug ? '' : cat.slug)}
            className={`shrink-0 flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
              category === cat.slug
                ? 'bg-emerald-500 text-white'
                : 'bg-white text-stone-500 border border-stone-200 hover:border-emerald-200 hover:text-emerald-600'
            }`}
          >
            <span>{cat.icon}</span>
            {cat.name}
          </button>
        ))}
      </div>
    </div>

    {/* Mobile: wrap jadi 2 baris */}
    <div className="md:hidden flex flex-wrap gap-2 justify-center">
      <button
        onClick={() => setCategory('')}
        className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${
          !category ? 'bg-emerald-600 text-white' : 'bg-white text-stone-500 border border-stone-200'
        }`}
      >
        Semua
      </button>
      {CATEGORIES.map((cat) => (
        <button
          key={cat.slug}
          onClick={() => setCategory(category === cat.slug ? '' : cat.slug)}
          className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${
            category === cat.slug
              ? 'bg-emerald-500 text-white'
              : 'bg-white text-stone-500 border border-stone-200 hover:border-emerald-200'
          }`}
        >
          <span>{cat.icon}</span>
          {cat.name}
        </button>
      ))}
    </div>

  </div>
</section>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-[95%] mx-auto px-6 md:px-10 py-12">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Sidebar */}
          <aside className={`lg:w-60 shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white border border-stone-100 rounded-2xl p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <p className="text-[9px] uppercase tracking-[0.25em] text-stone-400 font-bold">— Filter</p>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-[9px] uppercase tracking-widest text-red-400 hover:text-red-500 font-bold flex items-center gap-1 transition-colors"
                  >
                    <X className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>

              {/* Province */}
              <div className="mb-6">
                <label className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-stone-500 font-bold mb-3">
                  <MapPin className="w-3 h-3 text-emerald-500" /> Provinsi
                </label>
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value)
                    setCity('')
                    setDistrict('')
                    setPage(1)
                  }}
                  className="w-full rounded-xl border border-stone-100 bg-stone-50 px-3 py-2.5 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                >
                  <option value="">{loadingProvinces ? 'Memuat...' : 'Semua Provinsi'}</option>
                  {provinces.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 font-bold mb-3">
                  Kabupaten/Kota
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value)
                    setDistrict('')
                    setPage(1)
                  }}
                  disabled={!province || loadingRegencies}
                  className="w-full rounded-xl border border-stone-100 bg-stone-50 px-3 py-2.5 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all disabled:opacity-60"
                >
                  <option value="">{loadingRegencies ? 'Memuat...' : 'Semua Kabupaten/Kota'}</option>
                  {regencies.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 font-bold mb-3">
                  Kecamatan
                </label>
                <select
                  value={district}
                  onChange={(e) => { setDistrict(e.target.value); setPage(1) }}
                  disabled={!province || !city || loadingDistricts}
                  className="w-full rounded-xl border border-stone-100 bg-stone-50 px-3 py-2.5 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all disabled:opacity-60"
                >
                  <option value="">{loadingDistricts ? 'Memuat...' : 'Semua Kecamatan'}</option>
                  {districts.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>

              {/* Seller Type */}
              <div className="mb-6">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 font-bold mb-3">
                  Tipe Penjual
                </label>
                <div className="space-y-2.5">
                  {[
                    { value: '', label: 'Semua' },
                    { value: 'FARMER', label: '🧑‍🌾 Petani' },
                    { value: 'FERTILIZER_SELLER', label: '🌱 Penjual Pupuk' },
                    { value: 'LIVESTOCK_BREEDER', label: '🐄 Peternak' },
                  ].map((opt) => (
                    <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="radio"
                        name="sellerType"
                        value={opt.value}
                        checked={sellerType === opt.value}
                        onChange={() => { setSellerType(opt.value); setPage(1) }}
                        className="w-3.5 h-3.5 text-emerald-500 border-stone-300 focus:ring-emerald-400"
                      />
                      <span className="text-xs text-stone-600 group-hover:text-stone-900 transition-colors">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 font-bold mb-3">
                  Rentang Harga
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full rounded-xl border border-stone-100 bg-stone-50 px-3 py-2 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                  <span className="text-stone-300 text-xs">—</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full rounded-xl border border-stone-100 bg-stone-50 px-3 py-2 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <button
                onClick={() => { setPage(1); fetchProducts() }}
                className="w-full py-2.5 bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-stone-900 transition-all"
              >
                Terapkan
              </button>
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1">
            {/* Top bar */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-stone-200 text-xs font-bold uppercase tracking-widest text-stone-500 hover:border-stone-300 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filter
                </button>
                <span className="text-xs text-stone-400 uppercase tracking-[0.15em] font-medium">
                  {isLoading ? 'Memuat...' : `${totalCount} produk`}
                </span>
              </div>

              {/* Sort */}
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1) }}
                  className="appearance-none pl-4 pr-8 py-2 bg-white border border-stone-200 rounded-full text-xs font-bold uppercase tracking-widest text-stone-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400 pointer-events-none" />
              </div>
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mb-6">
                {province && <FilterChip label={province} onRemove={() => setProvince('')} />}
                {city && <FilterChip label={city} onRemove={() => setCity('')} />}
                {district && <FilterChip label={district} onRemove={() => setDistrict('')} />}
                {sellerType && <FilterChip label={
                  sellerType === 'FARMER' ? 'Petani' : sellerType === 'FERTILIZER_SELLER' ? 'Penjual Pupuk' : 'Peternak'
                } onRemove={() => setSellerType('')} />}
                {minPrice && <FilterChip label={`Min: Rp ${Number(minPrice).toLocaleString('id-ID')}`} onRemove={() => setMinPrice('')} />}
                {maxPrice && <FilterChip label={`Max: Rp ${Number(maxPrice).toLocaleString('id-ID')}`} onRemove={() => setMaxPrice('')} />}
              </div>
            )}

            {/* Products grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden border border-stone-100 animate-pulse">
                    <div className="h-52 bg-stone-50" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 bg-stone-100 rounded-full" />
                      <div className="h-3 bg-stone-100 rounded-full w-2/3" />
                      <div className="h-3 bg-stone-100 rounded-full w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    unit={product.unit}
                    location={product.location}
                    city={product.city}
                    sellerName={product.seller.storeName}
                    sellerType={product.seller.type}
                    image={product.images[0]?.url}
                    isFeatured={product.isFeatured}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-32">
                <p className="text-5xl mb-6">🌿</p>
                <h3 className="text-lg font-light text-stone-700 mb-2 tracking-tight">Produk tidak ditemukan</h3>
                <p className="text-stone-400 text-sm mb-8 font-light">Coba ubah filter atau kata kunci pencarian</p>
                <button
                  onClick={clearFilters}
                  className="px-8 py-3 bg-emerald-600 text-white text-xs font-bold uppercase tracking-widest rounded-full hover:bg-stone-900 transition-all"
                >
                  Reset Filter
                </button>
              </div>
            )}

            {/* Pagination */}
            {!isLoading && totalCount > 12 && (
              <div className="flex items-center justify-center gap-3 mt-14">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-6 py-2.5 bg-white border border-stone-200 rounded-full text-xs font-bold uppercase tracking-widest text-stone-500 hover:border-stone-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Sebelumnya
                </button>
                <span className="px-6 py-2.5 bg-stone-900 text-white rounded-full text-xs font-bold uppercase tracking-widest">
                  {page}
                </span>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page * 12 >= totalCount}
                  className="px-6 py-2.5 bg-white border border-stone-200 rounded-full text-xs font-bold uppercase tracking-widest text-stone-500 hover:border-stone-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Berikutnya
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white text-stone-600 text-[10px] font-bold uppercase tracking-widest rounded-full border border-stone-200">
      {label}
      <button onClick={onRemove} className="hover:text-red-400 transition-colors">
        <X className="w-3 h-3" />
      </button>
    </span>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="w-6 h-6 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ProductsContent />
    </Suspense>
  )
}