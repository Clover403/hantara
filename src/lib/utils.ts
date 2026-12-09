import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatRelativeTime(date: Date | string): string {
  const now = new Date()
  const d = new Date(date)
  const diffMs = now.getTime() - d.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return 'Baru saja'
  if (diffMin < 60) return `${diffMin} menit lalu`
  if (diffHour < 24) return `${diffHour} jam lalu`
  if (diffDay < 7) return `${diffDay} hari lalu`
  return formatDate(date)
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}



export const CATEGORIES = [
  { name: 'Sayuran', slug: 'sayuran', icon: '🥬' },
  { name: 'Buah-buahan', slug: 'buah-buahan', icon: '🍎' },
  { name: 'Beras & Biji-bijian', slug: 'beras-biji', icon: '🌾' },
  { name: 'Umbi-umbian', slug: 'umbi-umbian', icon: '🥔' },
  { name: 'Rempah-rempah', slug: 'rempah', icon: '🌶️' },
  { name: 'Pupuk', slug: 'pupuk', icon: '🌱' },
  { name: 'Bibit & Benih', slug: 'bibit', icon: '🌿' },
  { name: 'Hasil Ternak', slug: 'ternak', icon: '🥚' },
]
