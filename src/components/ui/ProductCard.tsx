'use client'

import Link from 'next/link'
import { MapPin, Star, ShoppingCart } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface ProductCardProps {
  id: string
  name: string
  price: number
  unit: string
  location: string
  city: string
  sellerName: string
  sellerType: string
  image?: string
  isFeatured?: boolean
  rating?: number
  reviewCount?: number
  className?: string
}

export default function ProductCard({
  id,
  name,
  price,
  unit,
  location,
  city,
  sellerName,
  sellerType,
  image,
  isFeatured,
  rating = 4.8,
  reviewCount = 0,
  className,
}: ProductCardProps) {
  const sellerBadge =
    sellerType === 'FARMER'
      ? { label: 'Petani', color: 'bg-green-100 text-green-700' }
      : sellerType === 'FERTILIZER_SELLER'
      ? { label: 'Penjual Pupuk', color: 'bg-amber-100 text-amber-700' }
      : sellerType === 'LIVESTOCK_BREEDER'
      ? { label: 'Peternak', color: 'bg-rose-100 text-rose-700' }
      : { label: 'Penjual', color: 'bg-blue-100 text-blue-700' }

  return (
    <Link href={`/products/${id}`} className={cn('block group', className)}>
      <div className="product-card bg-white rounded-2xl overflow-hidden border border-green-100 hover:border-green-200">
        {/* Image */}
        <div className="relative h-48 bg-green-50 overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover product-image-zoom"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-5xl opacity-40">🌿</div>
            </div>
          )}
          {isFeatured && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-green-600 text-white text-xs font-semibold rounded-full shadow-sm">
              Unggulan
            </span>
          )}
          <span
            className={cn(
              'absolute top-3 right-3 px-2.5 py-1 text-xs font-medium rounded-full',
              sellerBadge.color
            )}
          >
            {sellerBadge.label}
          </span>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2 group-hover:text-green-700 transition-colors">
            {name}
          </h3>

          {/* Price */}
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-lg font-bold text-green-700">{formatPrice(price)}</span>
            <span className="text-xs text-gray-400">/{unit}</span>
          </div>

          {/* Meta */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <MapPin className="w-3 h-3 text-green-500 shrink-0" />
              <span className="truncate">{city}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 truncate">{sellerName}</span>
              {reviewCount > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-xs text-gray-600 font-medium">{rating}</span>
                </div>
              )}
            </div>
          </div>

          {/* CTA */}
          <button className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-green-50 hover:bg-green-600 text-green-700 hover:text-white text-xs font-semibold rounded-xl transition-all border border-green-200 hover:border-green-600">
            <ShoppingCart className="w-3.5 h-3.5" />
            Tambah ke Keranjang
          </button>
        </div>
      </div>
    </Link>
  )
}
