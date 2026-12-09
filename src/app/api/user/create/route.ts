import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { name, email, supabaseId } = await req.json()
    if (!name || !email || !supabaseId) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { supabaseId } })
    if (existing) return NextResponse.json(existing)

    const user = await prisma.user.create({
      data: { name, email, supabaseId },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('User create error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
