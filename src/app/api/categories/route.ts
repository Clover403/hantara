import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createRouteErrorResponse } from '@/lib/api-error'

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(categories)
  } catch (error) {
    return createRouteErrorResponse('Categories GET error', error)
  }
}
