'use client'

import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/utils'

type Verification = {
  id: string
  storeName: string
  type: string
  location: string
  province: string
  city: string
  phone?: string | null
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  adminNote?: string | null
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    avatarUrl?: string | null
  }
}

export default function AdminVerificationsPage() {
  const [items, setItems] = useState<Verification[]>([])
  const [loading, setLoading] = useState(true)
  const [actingId, setActingId] = useState<string | null>(null)

  const load = async () => {
    try {
      const res = await fetch('/api/admin/verifications')
      if (!res.ok) throw new Error()
      setItems(await res.json())
    } catch {
      toast.error('Gagal memuat data verifikasi')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleAction = async (verificationId: string, action: 'APPROVE' | 'REJECT') => {
    const adminNote = action === 'REJECT'
      ? prompt('Masukkan alasan penolakan (wajib):', 'Dokumen tidak valid')
      : prompt('Catatan admin (opsional):', 'Pengajuan disetujui')

    if (action === 'REJECT' && !adminNote) return

    setActingId(verificationId)
    try {
      const res = await fetch('/api/admin/verifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verificationId, action, adminNote }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui')

      toast.success(action === 'APPROVE' ? 'Seller disetujui' : 'Seller ditolak')
      await load()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Aksi gagal')
    } finally {
      setActingId(null)
    }
  }

  if (loading) return <div className="h-40 animate-pulse rounded-2xl bg-white" />

  return (
    <section>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Review Seller</h1>
      <p className="mb-6 text-sm text-slate-500">Setujui atau tolak pengajuan seller baru.</p>

      <div className="space-y-4">
        {items.map((item) => (
          <article key={item.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{item.storeName}</h2>
                <p className="text-sm text-slate-500">{item.user.name} • {item.user.email}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                item.status === 'PENDING'
                  ? 'bg-amber-50 text-amber-700'
                  : item.status === 'APPROVED'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-red-50 text-red-700'
              }`}>
                {item.status}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 text-sm text-slate-600 md:grid-cols-2">
              <p><span className="font-medium">Jenis:</span> {item.type}</p>
              <p><span className="font-medium">Lokasi:</span> {item.location}, {item.city}, {item.province}</p>
              <p><span className="font-medium">Telepon:</span> {item.phone || '-'}</p>
              <p><span className="font-medium">Diajukan:</span> {formatDate(item.createdAt)}</p>
            </div>

            {item.adminNote && (
              <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
                <span className="font-medium">Catatan admin:</span> {item.adminNote}
              </div>
            )}

            {item.status === 'PENDING' && (
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleAction(item.id, 'APPROVE')}
                  disabled={actingId === item.id}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleAction(item.id, 'REJECT')}
                  disabled={actingId === item.id}
                  className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            )}
          </article>
        ))}

        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
            Belum ada pengajuan seller.
          </div>
        )}
      </div>
    </section>
  )
}
