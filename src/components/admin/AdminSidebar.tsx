'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, ShieldCheck, PackageSearch } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { href: '/admin', label: 'Overview', icon: BarChart3 },
  { href: '/admin/verifications', label: 'Review Seller', icon: ShieldCheck },
  { href: '/admin/products', label: 'Review Produk', icon: PackageSearch },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-700">Admin Panel</p>
      <nav className="space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
