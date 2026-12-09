'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Package, ShoppingBag, MessageCircle, TrendingUp, Plus, ChevronRight, Star } from 'lucide-react'
import { formatPrice } from '@/lib/utils'

interface DashboardStats {
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  totalMessages: number
  recentOrders: {
    id: string
    status: string
    totalAmount: number
    createdAt: string
    items: { quantity: number; product: { name: string } }[]
  }[]
}

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [sellerName, setSellerName] = useState('')

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/user/me?full=true')
      if (res.status === 401) { router.push('/login'); return }
      const data = await res.json()
      if (!data.sellerProfile) { router.push('/profile'); return }

      setSellerName(data.sellerProfile.storeName)

      const [productsRes, ordersRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/orders?role=seller'),
      ])

      if (productsRes.ok) {
        const statsData = await productsRes.json()
        setStats(statsData)
      } else {
        // Fallback stats from profile
        setStats({
          totalProducts: data.sellerProfile._count?.products || 0,
          totalOrders: 0,
          totalRevenue: 0,
          totalMessages: 0,
          recentOrders: [],
        })
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])

  if (loading) {
    return (
      <div className="min-h-screen pt-24! pb-16! px-4! max-w-6xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-100 rounded-xl w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl" />)}
          </div>
        </div>
      </div>
    )
  }

  const statCards = [
    { label: 'Total Produk', value: stats?.totalProducts || 0, icon: <Package className="w-6 h-6" />, color: 'bg-emerald-50 text-emerald-600', href: '/dashboard/products' },
    { label: 'Total Pesanan', value: stats?.totalOrders || 0, icon: <ShoppingBag className="w-6 h-6" />, color: 'bg-emerald-50 text-emerald-600', href: '/dashboard/orders' },
    { label: 'Total Pendapatan', value: formatPrice(stats?.totalRevenue || 0), icon: <TrendingUp className="w-6 h-6" />, color: 'bg-emerald-50 text-emerald-600', href: '/dashboard/orders' },
    { label: 'Pesan Masuk', value: stats?.totalMessages || 0, icon: <MessageCircle className="w-6 h-6" />, color: 'bg-emerald-50 text-emerald-600', href: '/chat' },
  ]

  return (
    <div className="min-h-screen pt-24! pb-16! px-4! max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Selamat datang kembali, <span className="text-emerald-600 font-semibold">{sellerName}</span> 👋</p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-emerald-700 transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
          >
            <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center mb-3`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Aksi Cepat</h2>
          <div className="space-y-3">
            {[
              { label: 'Tambah Produk Baru', desc: 'Jual lebih banyak produk', icon: '🌿', href: '/products/new' },
              { label: 'Kelola Produk', desc: 'Edit atau hapus produk', icon: '📦', href: '/dashboard/products' },
              { label: 'Lihat Pesanan', desc: 'Kelola pesanan masuk', icon: '🛒', href: '/dashboard/orders' },
              { label: 'Chat dengan Pembeli', desc: 'Balas pesan pembeli', icon: '💬', href: '/chat' },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <span className="text-2xl">{action.icon}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{action.label}</p>
                  <p className="text-xs text-gray-500">{action.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="bg-linear-to-br from-emerald-600 to-emerald-700 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-yellow-300" />
            <h2 className="font-semibold">Tips Meningkatkan Penjualan</h2>
          </div>
          <ul className="space-y-3 text-sm text-emerald-100">
            <li className="flex items-start gap-2">
              <span className="text-emerald-300 mt-0.5">✓</span>
              Tambahkan foto produk yang jelas dan menarik
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-300 mt-0.5">✓</span>
              Tulis deskripsi produk yang lengkap dan informatif
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-300 mt-0.5">✓</span>
              Respon chat pembeli dengan cepat dan ramah
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-300 mt-0.5">✓</span>
              Update stok secara rutin agar tidak kehabisan
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-300 mt-0.5">✓</span>
              Berikan harga yang kompetitif dan transparan
            </li>
          </ul>
          <Link
            href="/products/new"
            className="mt-6 inline-flex items-center gap-2 bg-white text-emerald-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Mulai Jual Sekarang
          </Link>
        </div>
      </div>
    </div>
  )
}
