import Link from 'next/link'
import { Leaf, Instagram, Facebook, Twitter, Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#FAFAF8] border-t border-stone-100 text-stone-900 font-sans tracking-tight">
      <div className="max-w-[95%] mx-auto px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8">

          {/* Brand Identity */}
          <div className="lg:col-span-4 space-y-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-100">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold tracking-tighter uppercase text-stone-900">Hantara</span>
            </Link>
            <p className="text-stone-400 text-lg font-light leading-relaxed max-w-sm">
              Membangun jembatan digital antara kekayaan alam Indonesia dan kemudahan akses pangan berkualitas.
            </p>
            <div className="flex gap-4">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="group w-10 h-10 border border-stone-200 rounded-full flex items-center justify-center hover:bg-stone-900 hover:border-stone-900 transition-all duration-300"
                >
                  <Icon className="w-4 h-4 text-stone-400 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-2 space-y-6">
            <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.3em]">Platform</h4>
            <ul className="space-y-4">
              {[
                { href: '/', label: 'Beranda' },
                { href: '/products', label: 'Produk' },
                { href: '/profile', label: 'Profil' },
                { href: '/cart', label: 'Keranjang' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="group flex items-center text-stone-400 hover:text-stone-900 text-sm font-light transition-all">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-all -translate-y-1 group-hover:translate-y-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-6">
            <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.3em]">Categories</h4>
            <ul className="space-y-4">
              {['Sayuran', 'Buah-buahan', 'Beras & Biji', 'Pupuk', 'Rempah'].map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/products?category=${cat.toLowerCase()}`}
                    className="text-stone-400 hover:text-stone-900 text-sm font-light transition-all"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4 space-y-6">
            <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.3em]">Contact Us</h4>
            <div className="space-y-5">
              <div className="group flex items-start gap-4">
                <div className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-emerald-50 transition-colors">
                  <Mail className="w-4 h-4 text-emerald-500" />
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold tracking-widest mb-1">Email</p>
                  <p className="text-stone-600 text-sm font-light">concierge@hantara.id</p>
                </div>
              </div>

              <div className="group flex items-start gap-4">
                <div className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-emerald-50 transition-colors">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold tracking-widest mb-1">Location</p>
                  <p className="text-stone-600 text-sm font-light">Sudirman Central, Jakarta</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-24 pt-8 border-t border-stone-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">
            © 2026 Hantara. Crafted for a better ecosystem.
          </p>
          <div className="flex items-center gap-8">
            <Link href="#" className="text-stone-400 hover:text-emerald-600 text-[10px] font-bold uppercase tracking-widest transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-stone-400 hover:text-emerald-600 text-[10px] font-bold uppercase tracking-widest transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}