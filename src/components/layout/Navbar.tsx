'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  Leaf,
  Package,
  Settings,
  Store,
  Bell,
  Shield,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null)

  const isHomePage = pathname === '/'

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch('/api/user/me')
      if (res.ok) setUser(await res.json())
    }
    fetchUser()
  }, [pathname])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node

      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsProfileMenuOpen(false)
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        mobileMenuButtonRef.current &&
        !mobileMenuButtonRef.current.contains(target)
      ) {
        setIsMobileMenuOpen(false)
      }
    }

    if (isProfileMenuOpen || isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isProfileMenuOpen, isMobileMenuOpen])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setIsProfileMenuOpen(false)
  }, [pathname])

  const handleProfileToggle = () => {
    setIsProfileMenuOpen((prev) => !prev)
    setIsMobileMenuOpen(false)
  }

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen((prev) => !prev)
    setIsProfileMenuOpen(false)
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    setIsProfileMenuOpen(false)
    setIsMobileMenuOpen(false)
    router.push('/')
  }

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Marketplace' },
    { href: '/chat', label: 'Chat' },
  ]
  const visibleNavLinks = user?.isAdmin
    ? [...navLinks, { href: '/admin', label: 'Admin' }]
    : navLinks

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-100 transition-all duration-500 border-b',
        // Efek Glassmorphism:
        // Saat di Home & belum scroll: Full Transparan
        // Saat sudah scroll atau di halaman lain: Glassy (blur + white transparan)
        (isHomePage && !isScrolled)
          ? 'bg-transparent border-transparent py-6'
          : 'bg-white/70 backdrop-blur-xl border-white/20 py-3 shadow-[0_4px_30px_rgba(0,0,0,0.03)]'
      )}
    >
      <nav className="max-w-[95%] mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center transition-all duration-500 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className={cn(
              "text-xl font-bold tracking-tighter uppercase",
              (isHomePage && !isScrolled) ? "text-white" : "text-slate-900"
            )}>
              Hantara
            </span>
          </Link>

          {/* Nav Links */}
          <div className="hidden lg:flex items-center gap-10">
            {visibleNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative py-1 group',
                  (isHomePage && !isScrolled) ? 'text-white/80 hover:text-white' : 'text-slate-500 hover:text-emerald-600',
                  pathname === link.href && (isHomePage && !isScrolled ? 'text-white' : 'text-emerald-600')
                )}
              >
                {link.label}
                <span className={cn(
                  "absolute -bottom-1 left-0 h-[1.5px] transition-all duration-300",
                  pathname === link.href ? "w-full" : "w-0 group-hover:w-full",
                  (isHomePage && !isScrolled) ? "bg-white" : "bg-emerald-500"
                )} />
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            <button className={cn(
              "p-2.5 rounded-full transition-all",
              (isHomePage && !isScrolled) 
                ? "text-white hover:bg-white/10" 
                : "text-slate-600 hover:bg-emerald-50"
            )}>
              <Search className="w-5 h-5 stroke-[1.5px]" />
            </button>

            <Link href="/cart" className={cn(
              "p-2.5 rounded-full transition-all relative group",
              (isHomePage && !isScrolled) 
                ? "text-white hover:bg-white/10" 
                : "text-slate-600 hover:bg-emerald-50"
            )}>
              <ShoppingCart className="w-5 h-5 stroke-[1.5px] group-hover:scale-110 transition-transform" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white" />
            </Link>

            <div className={cn(
              "h-5 w-px mx-2 hidden md:block transition-colors",
              (isHomePage && !isScrolled) ? "bg-white/20" : "bg-slate-200"
            )} />

            {!user ? (
              <div className="hidden md:flex items-center gap-6">
                <Link href="/login" className={cn(
                  "text-[10px] font-bold uppercase tracking-widest transition-colors",
                  (isHomePage && !isScrolled) ? "text-white hover:text-emerald-300" : "text-slate-600 hover:text-emerald-600"
                )}>
                  Login
                </Link>
                <Link href="/register" className={cn(
                  "px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-full transition-all shadow-lg",
                  (isHomePage && !isScrolled) 
                    ? "bg-white text-emerald-900 hover:bg-emerald-50 shadow-white/5" 
                    : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20"
                )}>
                  Join Us
                </Link>
              </div>
            ) : (
              <div className="relative" ref={profileRef}>
                <button onClick={handleProfileToggle} className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold border border-emerald-200 hover:scale-105 transition-transform">
                  {user.name?.charAt(0)}
                </button>
                
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl z-50">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                    <div className="py-2">
                      <Link href="/profile" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm">
                        <Settings className="w-4 h-4" />
                        Profil
                      </Link>
                      <Link href="/orders" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm">
                        <Package className="w-4 h-4" />
                        Pesanan
                      </Link>
                      <Link href="/notifications" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm">
                        <Bell className="w-4 h-4" />
                        Notifikasi
                      </Link>
                      {user.isAdmin && (
                        <Link href="/admin" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm">
                          <Shield className="w-4 h-4" />
                          Admin Panel
                        </Link>
                      )}
                     
                      {user.sellerProfile && (
                        <>
                          <Link href="/dashboard" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm">
                            <Store className="w-4 h-4" />
                            Dashboard
                          </Link>
                          <Link href="/products/new" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm">
                            <Package className="w-4 h-4" />
                            Tambah Produk
                          </Link>
                        </>
                      )}
                      {!user.sellerProfile && (
                        <Link href="/seller/verify" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm">
                          <Store className="w-4 h-4" />
                          Daftar Jadi Seller
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-slate-100 py-2">
                      <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-slate-50 text-red-600 text-sm font-medium">
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button 
              ref={mobileMenuButtonRef}
              onClick={handleMobileMenuToggle}
              className={cn(
                "lg:hidden p-2 rounded-lg transition-colors", 
                (isHomePage && !isScrolled) ? "text-white hover:bg-white/10" : "text-slate-900 hover:bg-slate-100"
              )}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu - Glassy Overlay */}
      {isMobileMenuOpen && (
        <div ref={mobileMenuRef} className="lg:hidden absolute top-full left-0 w-full bg-white/90 backdrop-blur-2xl border-b border-white/20 p-8 space-y-6 animate-in slide-in-from-top duration-300 z-40">
          <div className="flex flex-col gap-6">
            {visibleNavLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-slate-800 border-b border-slate-100 pb-2">
                {link.label}
              </Link>
            ))}
            {user && (
              <>
                <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-slate-800 border-b border-slate-100 pb-2">
                  Profil
                </Link>
                <Link href="/orders" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-slate-800 border-b border-slate-100 pb-2">
                  Pesanan
                </Link>
                <Link href="/notifications" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-slate-800 border-b border-slate-100 pb-2">
                  Notifikasi
                </Link>
                {user.isAdmin && (
                  <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-slate-800 border-b border-slate-100 pb-2">
                    Admin Panel
                  </Link>
                )}
                {user.sellerProfile && (
                  <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-slate-800 border-b border-slate-100 pb-2">
                    Dashboard
                  </Link>
                )}
                {!user.sellerProfile && (
                  <Link href="/seller/verify" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium text-slate-800 border-b border-slate-100 pb-2">
                    Daftar Jadi Seller
                  </Link>
                )}
                <button onClick={handleLogout} className="text-lg font-medium text-red-600 border-b border-slate-100 pb-2 text-left">
                  Logout
                </button>
              </>
            )}
            {!user && (
              <Link href="/register" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-4 bg-emerald-600 text-white text-center rounded-xl font-bold">
                Get Started
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}