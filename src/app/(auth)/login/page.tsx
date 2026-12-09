'use client'

import { useState, Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff, Leaf, Mail, Lock, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return toast.error('Lengkapi semua field')
    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Login gagal')
        return
      }
      toast.success('Selamat datang kembali!')
      const next = searchParams.get('next') || '/'
      router.push(next)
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
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=1200"
          alt="Lahan Pertanian Hantara"
          fill
          priority
          className="object-cover opacity-50 scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-tr from-emerald-950 via-emerald-950/60 to-transparent" />

        <div className="relative z-10 w-full flex flex-col justify-between p-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tighter">Hantara</span>
          </Link>

          <div className="max-w-md">
            <h2 className="text-5xl font-extralight text-white leading-tight mb-6">
              Welcome <span className="font-medium text-emerald-400">Back.</span>
            </h2>
            <p className="text-emerald-100/70 text-lg font-light leading-relaxed mb-10">
              Lanjutkan perjalanan Anda dalam mendukung ekosistem pangan yang berkelanjutan di Indonesia.
            </p>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '10K+', label: 'Verified Farmers' },
                { value: '50K+', label: 'Premium Products' },
              ].map((s) => (
                <div key={s.label} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 transition-all hover:bg-white/10">
                  <div className="text-2xl font-light text-white">{s.value}</div>
                  <div className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-emerald-100/40 text-[10px] tracking-[0.3em] uppercase font-bold">
            Sustainable Agri-Solutions © 2026
          </p>
        </div>
      </div>

      {/* Right panel - Minimalist Form */}
      <div className="flex-1 flex items-center justify-center px-8 lg:px-24">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-3xl font-light text-slate-900">Sign In</h1>
            <p className="text-slate-400 mt-2 font-light text-sm">
              Belum memiliki akun?{' '}
              <Link href="/register" className="text-emerald-600 font-bold hover:text-emerald-700 transition-colors">Daftar Sekarang</Link>
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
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

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Password</label>
                <Link href="#" className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest hover:text-emerald-700">Forgot?</Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-emerald-200 disabled:opacity-60 disabled:shadow-none"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="mt-12 text-center text-[10px] text-slate-400 uppercase tracking-widest leading-relaxed">
            Secured by Hantara Trust Engine <br />
            <Link href="#" className="hover:text-emerald-600">Privacy Policy</Link> &bull; <Link href="#" className="hover:text-emerald-600">Terms</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginForm />
    </Suspense>
  )
}

