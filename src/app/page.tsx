import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight, Leaf, ShieldCheck, MessageCircle, TrendingUp,
  MapPin, Star, Users, Package, ChevronRight, CheckCircle2
} from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'

async function getFeaturedProducts() {
  // Disabled for now - database not available in dev
  // This will be re-enabled once Supabase is properly configured
  return []
}

export default async function HomePage() {
  const featuredProducts: any[] = await getFeaturedProducts()

  const features = [
    { icon: <Leaf className="w-5 h-5" />, title: 'Direct Sourcing', desc: 'Produk segar langsung dari tangan pertama tanpa perantara.' },
    { icon: <MessageCircle className="w-5 h-5" />, title: 'Live Negotiation', desc: 'Sistem tawar-menawar transparan secara real-time.' },
    { icon: <ShieldCheck className="w-5 h-5" />, title: 'Secure Escrow', desc: 'Perlindungan transaksi penuh untuk ketenangan Anda.' },
    { icon: <TrendingUp className="w-5 h-5" />, title: 'Empowering Farmers', desc: 'Membantu digitalisasi dan ekspansi pasar petani lokal.' },
  ]

  const stats = [
    { value: '10K+', label: 'Verified Farmers' },
    { value: '50K+', label: 'Fine Products' },
    { value: '34', label: 'Provinces' },
    { value: '4.9', label: 'User Rating' },
  ]

  const placeholderProducts = [
    { name: 'Bayam Organik Premium', price: 8000, unit: 'ikat', city: 'Bandung', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&q=80' },
    { name: 'Tomat Cherry Segar', price: 25000, unit: 'kg', city: 'Malang', image: 'https://images.unsplash.com/photo-1582284540020-8acbe03f4924?w=600&q=80' },
    { name: 'Mangga Harum Manis', price: 35000, unit: 'kg', city: 'Probolinggo', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80' },
    { name: 'Cabe Merah Keriting', price: 45000, unit: 'kg', city: 'Brebes', image: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=600&q=80' },
  ]

  return (
    <div className="bg-[#FAFAF8] font-sans tracking-tight">

      {/* ── HERO ── full screen image, bleeds into white below */}
      <section className="relative h-screen w-full flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=2400"
            alt="Hantara Farm"
            fill
            priority
            className="object-cover scale-105"
          />
          {/* gradient kiri & bawah → bleed ke white section berikutnya */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent z-10" />
          {/* <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#FAFAF8] z-10" /> */}
        </div>

        <div className="relative z-20 max-w-[95%] mx-auto px-6 md:px-10 w-full pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8">
              <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-5 py-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-bold text-white uppercase tracking-[0.3em]">Direct From Indonesian Soil</span>
              </div>

              <div className="space-y-4 max-w-3xl">
                <h1 className="text-6xl lg:text-[100px] font-extralight text-white leading-[0.95] tracking-tighter">
                  Purely <span className="font-light text-emerald-400">Fresh.</span> <br />
                  Deeply <span>Rooted.</span>
                </h1>
                <p className="text-lg md:text-xl text-white/60 leading-relaxed max-w-xl font-light">
                  Menghubungkan Anda langsung dengan hasil tani kurasi terbaik.
                  Teknologi modern untuk menjaga kesegaran tradisi Indonesia.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 pt-4">
                <Link href="/products" className="group flex items-center justify-center gap-4 bg-emerald-500 text-white px-10 py-5 rounded-full font-bold uppercase tracking-widest text-[11px] hover:bg-emerald-400 transition-all shadow-2xl shadow-emerald-900/40">
                  Explore Collection <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                </Link>
                <Link href="/register" className="flex items-center justify-center px-10 py-5 rounded-full font-bold uppercase tracking-widest text-[11px] text-white border border-white/20 backdrop-blur-md hover:bg-white/10 transition-all">
                  Join the Ecosystem
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 hidden lg:flex justify-end">
              <div className="relative group w-full max-w-[380px]">
                <div className="absolute -inset-4 bg-emerald-500/10 rounded-[3rem] blur-3xl opacity-0 group-hover:opacity-100 transition duration-700" />
                <div className="relative bg-white/[0.07] backdrop-blur-2xl border border-white/15 p-10 rounded-[3rem] shadow-2xl overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                  <div className="relative space-y-10">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Curation</p>
                        <h4 className="text-white text-2xl font-light">This Week's Pick</h4>
                      </div>
                      <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center">
                        <Star className="w-5 h-5 text-emerald-400" />
                      </div>
                    </div>
                    <div className="space-y-8">
                      {[
                        { name: 'Red Chilies', city: 'Malang', price: '45k', img: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&q=80&w=200' },
                        { name: 'Organic Spinach', city: 'Lembang', price: '15k', img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=200' },
                        { name: 'Sweet Mango', city: 'Cirebon', price: '32k', img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=200' },
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between group/item">
                          <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/5 grayscale group-hover/item:grayscale-0 transition-all duration-500">
                              <img src={item.img} alt={item.name} className="w-full h-full object-cover scale-110 group-hover/item:scale-100 transition-transform" />
                            </div>
                            <div>
                              <p className="text-white text-sm font-medium tracking-tight group-hover/item:text-emerald-400 transition-colors">{item.name}</p>
                              <p className="text-white/30 text-[9px] uppercase tracking-widest mt-1 font-bold">{item.city}</p>
                            </div>
                          </div>
                          <p className="text-white text-sm font-light italic">IDR {item.price}</p>
                        </div>
                      ))}
                    </div>
                    <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all">
                      View All Marketplace
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

     {/* ── STATS ── */}
<section className="py-20 bg-[#FAFAF8]">
  <div className="max-w-[95%] mx-auto px-6 md:px-10">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className="group relative bg-white border border-stone-100 rounded-2xl px-8 py-10 hover:border-emerald-100 hover:shadow-lg hover:shadow-emerald-50/50 transition-all duration-300 overflow-hidden"
        >
          {/* Corner accent */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-50 rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-all duration-300" />

          <div className="relative">
            <div className="text-[9px] uppercase tracking-[0.25em] text-stone-300 font-bold mb-4">
              {String(i + 1).padStart(2, '0')}
            </div>
            <div className="text-5xl font-extralight text-stone-900 tracking-tighter mb-3 group-hover:text-emerald-600 transition-colors duration-300">
              {stat.value}
            </div>
            <div className="h-px w-8 bg-stone-200 group-hover:bg-emerald-300 transition-colors duration-300 mb-3" />
            <div className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-semibold">
              {stat.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>

      {/* ── CORE PHILOSOPHY ── */}
      <section className="py-40 bg-[#FAFAF8] relative overflow-hidden">
        <div className="relative max-w-[95%] mx-auto px-6 md:px-10">

          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-24 gap-10">
            <div className="max-w-2xl">
              <p className="text-emerald-600 text-[10px] font-bold uppercase tracking-[0.35em] mb-6">— Core Philosophy</p>
              <h2 className="text-5xl lg:text-6xl font-extralight text-stone-900 leading-[1.1] tracking-tight">
                A seamless bridge between{' '}
                <span className="italic text-stone-400 font-light" style={{ fontFamily: 'Georgia, serif' }}>nature</span>{' '}
                and{' '}
                <span className="text-emerald-600">modern commerce.</span>
              </h2>
            </div>
            <p className="text-stone-400 max-w-xs font-light leading-relaxed text-sm">
              Kami kurasi setiap langkah, memastikan kualitas artisan dari ladang terbaik di seluruh nusantara sampai ke pintu Anda.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, i) => (
              <div key={feature.title} className="group relative p-8 rounded-[2rem] bg-white border border-stone-100 hover:border-emerald-100 hover:shadow-xl hover:shadow-emerald-50 transition-all duration-500 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent opacity-0 group-hover:opacity-100 transition duration-500 rounded-[2rem]" />
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-center mb-8 group-hover:bg-emerald-50 group-hover:border-emerald-100 transition-all">
                    <div className="text-stone-300 group-hover:text-emerald-500 transition-colors">
                      {feature.icon}
                    </div>
                  </div>
                  <div className="text-[9px] text-stone-300 uppercase tracking-[0.2em] font-bold mb-3">0{i + 1}</div>
                  <h3 className="text-lg font-medium text-stone-900 mb-3 tracking-tight">{feature.title}</h3>
                  <p className="text-sm text-stone-400 leading-relaxed font-light">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED COLLECTION ── */}
      <section className="py-40 bg-stone-50/70 relative">
        <div className="max-w-[95%] mx-auto px-6 md:px-10">
          <div className="flex items-end justify-between mb-20">
            <div>
              <p className="text-emerald-600 text-[10px] font-bold uppercase tracking-[0.35em] mb-4">— Marketplace</p>
              <h2 className="text-4xl lg:text-5xl font-light text-stone-900 tracking-tight ">
                Featured Collection
              </h2>
              <div className="h-px w-16 bg-emerald-400 mt-5" />
            </div>
            <Link href="/products" className="group flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 hover:text-emerald-600 transition-colors">
              Explore All <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredProducts.length > 0
              ? featuredProducts.map((p) => (
                  <ProductCard
                    key={p.id} id={p.id} name={p.name} price={p.price}
                    unit={p.unit} location={p.location} city={p.city}
                    sellerName={p.seller.storeName} sellerType={p.seller.type}
                    image={p.images[0]?.url} isFeatured={p.isFeatured}
                  />
                ))
              : placeholderProducts.map((item, i) => (
                  <div key={i} className="group bg-white rounded-[2rem] overflow-hidden border border-stone-100 hover:border-stone-200 hover:shadow-2xl hover:shadow-stone-100/60 transition-all duration-700">
                    <div className="relative h-60 overflow-hidden bg-stone-50">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-white/20 via-transparent to-transparent" />
                      <div className="absolute top-4 left-4">
                        <div className="bg-white/90 backdrop-blur-md border border-stone-100 px-3 py-1 rounded-full">
                          <span className="text-[9px] text-stone-500 uppercase tracking-widest font-bold">{item.city}</span>
                        </div>
                      </div>
                      <div className="absolute top-4 right-4">
                        <div className="w-8 h-8 bg-white/90 backdrop-blur-md border border-stone-100 rounded-full flex items-center justify-center shadow-sm">
                          <Leaf className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-base font-medium text-stone-800 mb-4 tracking-tight group-hover:text-emerald-600 transition-colors">
                        {item.name}
                      </h3>
                      <div className="flex items-center justify-between pt-4 border-t border-stone-50">
                        <span className="text-stone-900 font-semibold text-sm">
                          Rp {item.price.toLocaleString('id-ID')}
                        </span>
                        <span className="text-[10px] text-stone-300 uppercase tracking-wider">/ {item.unit}</span>
                      </div>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* ── CTA — tidak diubah ── */}
      <section className="py-24 px-6 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto relative rounded-[3rem] bg-emerald-600 overflow-hidden py-20 px-8 text-center shadow-2xl shadow-emerald-200">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <svg width="100%" height="100%">
              <pattern id="grid-white" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#grid-white)" />
            </svg>
          </div>
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-light text-white mb-8">
              Ready to transform your <br /> sourcing experience?
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="bg-white text-emerald-700 px-10 py-4 rounded-full font-bold hover:shadow-xl hover:-translate-y-1 transition-all">
                Join the Network
              </Link>
              <Link href="/contact" className="border border-white/30 text-white px-10 py-4 rounded-full font-medium hover:bg-white/10 transition-all">
                Talk to Us
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}