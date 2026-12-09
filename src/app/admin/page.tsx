'use client'

import { useEffect, useState } from 'react'
import { BarChart3, Coins, ShieldAlert, PackageSearch } from 'lucide-react'
import { formatPrice } from '@/lib/utils'

type AdminStats = {
  totalSoldListings: number
  totalRevenue: number
  pendingVerifications: number
  pendingProducts: number
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch('/api/admin/stats')
        if (res.ok) {
          setStats(await res.json())
        }
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [])

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-40 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    )
  }

  const cards = [
    {
      label: 'Listing Terjual',
      value: stats?.totalSoldListings ?? 0,
      icon: BarChart3,
      tone: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Revenue Masuk',
      value: formatPrice(stats?.totalRevenue ?? 0),
      icon: Coins,
      tone: 'text-blue-700 bg-blue-50',
    },
    {
      label: 'Seller Pending',
      value: stats?.pendingVerifications ?? 0,
      icon: ShieldAlert,
      tone: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Produk Pending',
      value: stats?.pendingProducts ?? 0,
      icon: PackageSearch,
      tone: 'text-purple-700 bg-purple-50',
    },
  ]

  return (
    <section>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Admin Overview</h1>
      <p className="mb-6 text-sm text-slate-500">Pantau listing terjual, revenue, dan antrean review.</p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-1 text-sm text-slate-500">{card.label}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
