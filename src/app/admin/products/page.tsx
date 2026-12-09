'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { formatDate, formatPrice } from '@/lib/utils'

type ReviewStatus = 'PENDING' | 'APPROVED'

type ProductItem = {
  id: string
  name: string
  price: number
  unit: string
  stock: number
  isActive: boolean
  description: string
  createdAt: string
  images: { url: string }[]
  category: { name: string }
  seller: {
    storeName: string
    user: { name: string; email: string }
  }
}

const tabs: Array<{ label: string; value: ReviewStatus | 'ALL' }> = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Semua', value: 'ALL' },
]

export default function AdminProductReviewPage() {
  const [status, setStatus] = useState<ReviewStatus | 'ALL'>('PENDING')
  const [items, setItems] = useState<ProductItem[]>([])
  const [loading, setLoading] = useState(true)
  const [actingId, setActingId] = useState<string | null>(null)

  const load = useCallback(async (nextStatus = status) => {
    try {
      const res = await fetch(`/api/admin/products?status=${nextStatus}`)
      if (!res.ok) throw new Error()
      setItems(await res.json())
    } catch {
      toast.error('Gagal memuat data produk')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => {
    load(status)
  }, [load, status])

  const handleAction = async (productId: string, action: 'APPROVE' | 'REJECT') => {
    const reviewNote = action === 'REJECT'
      ? prompt('Masukkan alasan penolakan (wajib):', 'Deskripsi/foto produk perlu diperbaiki')
      : prompt('Catatan admin (opsional):', 'Produk disetujui')

    if (action === 'REJECT' && !reviewNote) return

    setActingId(productId)
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, action, reviewNote }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Aksi gagal')
      toast.success(action === 'APPROVE' ? 'Produk disetujui' : 'Produk ditolak')
      await load(status)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Aksi gagal')
    } finally {
      setActingId(null)
    }
  }

  return (
    <section>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Review Produk</h1>
      <p className="mb-6 text-sm text-slate-500">Setiap produk baru dari seller harus disetujui admin.</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setLoading(true)
              setStatus(tab.value)
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              status === tab.value
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            (() => {
              const reviewStatus: ReviewStatus = item.isActive ? 'APPROVED' : 'PENDING'
              const noteMatch = item.description.match(/^\[REVIEW_NOTE:([^\]]+)\]/)
              const reviewNote = noteMatch?.[1]
              return (
            <article key={item.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 overflow-hidden rounded-xl bg-slate-100">
                    {item.images[0] ? (
                      <Image src={item.images[0].url} alt={item.name} width={56} height={56} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div>
                    <h2 className="font-semibold text-slate-900">{item.name}</h2>
                    <p className="text-sm text-slate-500">{item.seller.storeName} • {item.seller.user.email}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.category.name} • {formatPrice(item.price)} / {item.unit} • stok {item.stock}</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  reviewStatus === 'PENDING'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}>
                  {reviewStatus}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-500">Diajukan: {formatDate(item.createdAt)}</p>

              {reviewNote && (
                <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
                  <span className="font-medium">Catatan review:</span> {reviewNote}
                </div>
              )}

              {reviewStatus === 'PENDING' && (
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
              )
            })()
          ))}

          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
              Tidak ada produk pada status ini.
            </div>
          )}
        </div>
      )}
    </section>
  )
}
