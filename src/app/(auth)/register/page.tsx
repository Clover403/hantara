'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Eye, EyeOff, Leaf, Mail, Lock, User, ArrowRight,
  CheckCircle2, Store, MessageSquare, ShieldCheck
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !password) return toast.error('Lengkapi semua field')
    if (password.length < 8) return toast.error('Password minimal 8 karakter')
    if (password !== confirmPassword) return toast.error('Password tidak cocok')

    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Registrasi gagal')
        return
      }
      toast.success('Akun berhasil dibuat! Selamat datang di Hantara')
      router.push('/')
      router.refresh()
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-sans tracking-tight">
      {/* Left panel - Cinematic Image Overlay */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-emerald-950">
        <Image
          src="https://images.unsplash.com/photo-1586099529369-00432c0492cd?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YnVhaCUyMGJ1YWhhbnxlbnwwfHwwfHx8MA%3D%3D"
          alt="Pertanian Hantara"
          fill
          priority
          className="object-cover opacity-60 scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black-950 via-emerald-950/40 to-transparent" />

        <div className="relative z-10 w-full flex flex-col justify-between p-16">
          <Link href="/" className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
                        <Leaf className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-2xl font-bold text-white tracking-tighter">Hantara</span>
                    </Link>

          <div className="max-w-md mt-50">
            <h2 className="text-5xl font-extralight text-white leading-tight mb-6">
              Empowering <span className="font-medium text-emerald-400">Local Agriculture.</span>
            </h2>
            <p className="text-emerald-100/70 text-lg font-light leading-relaxed mb-10">
              Bergabunglah dengan ekosistem digital yang menghubungkan hasil bumi terbaik langsung ke meja makan.
            </p>

            <div className="space-y-5">
              {[
                { icon: <CheckCircle2 className="w-5 h-5" />, text: 'Akses gratis selamanya' },
                { icon: <Store className="w-5 h-5" />, text: 'Direct-to-consumer marketplace' },
                { icon: <MessageSquare className="w-5 h-5" />, text: 'Negosiasi real-time transparan' },
                { icon: <ShieldCheck className="w-5 h-5" />, text: 'Sistem pembayaran aman (Escrow)' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 text-emerald-100/90 group">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                    {item.icon}
                  </div>
                  <span className="text-sm font-medium tracking-wide uppercase italic text-[10px]">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-emerald-100/40 text-xs tracking-widest uppercase font-bold">
            Premium Agricultural Solution © 2026
          </p>
        </div>
      </div>

      {/* Right panel - Minimalist Form */}
      <div className="flex-1 flex items-center justify-center px-8 lg:px-24">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-3xl font-light text-slate-900 leading-tight">Create Account</h1>
            <p className="text-slate-400 mt-2 font-light">
              Mulai perjalanan Anda bersama Hantara hari ini.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full pl-12 pr-12 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-emerald-500 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                className="w-full px-6 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-emerald-200 disabled:opacity-60 disabled:shadow-none translate-y-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign Up Now <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-sm text-slate-400 font-light">
              Sudah memiliki akun?{' '}
              <Link href="/login" className="text-emerald-600 font-bold hover:text-emerald-700 transition-colors">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
