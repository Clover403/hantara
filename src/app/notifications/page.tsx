'use client'

import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatRelativeTime } from '@/lib/utils'

type Notification = {
  id: string
  title: string
  message: string
  type: 'INFO' | 'SELLER_VERIFICATION' | 'PRODUCT_REVIEW'
  isRead: boolean
  createdAt: string
}

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const res = await fetch('/api/notifications')
      if (!res.ok) throw new Error()
      setItems(await res.json())
    } catch {
      toast.error('Gagal memuat notifikasi')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const markAllRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      })
      if (!res.ok) throw new Error()
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
      toast.success('Semua notifikasi ditandai sudah dibaca')
    } catch {
      toast.error('Gagal memperbarui notifikasi')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="mx-auto w-full max-w-3xl px-4">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Notifikasi</h1>
            <p className="text-sm text-slate-500">Update review seller dan produk kamu ada di sini.</p>
          </div>
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <CheckCheck className="h-4 w-4" />
            Tandai semua
          </button>
        </div>

        {loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
            Belum ada notifikasi.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <article
                key={item.id}
                className={`rounded-2xl border bg-white p-4 shadow-sm ${
                  item.isRead ? 'border-slate-100' : 'border-emerald-200'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-emerald-600" />
                    <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                  </div>
                  <span className="text-xs text-slate-400">{formatRelativeTime(item.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-600">{item.message}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
