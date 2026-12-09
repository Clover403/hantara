import { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'

const DATABASE_ERROR_LOG_COOLDOWN_MS = 15000

let lastDatabaseErrorLogAt = 0
let lastDatabaseErrorMessage = ''

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}

export function isDatabaseConnectionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientInitializationError) return true

  const message = getErrorMessage(error).toLowerCase()

  return [
    'tenant or user not found',
    'error querying the database',
    "can't reach database server",
    'connection refused',
    'timed out',
    'server has closed the connection',
  ].some((fragment) => message.includes(fragment))
}

function logDatabaseError(routeName: string, error: unknown) {
  const message = getErrorMessage(error)
  const now = Date.now()
  const shouldLog =
    now - lastDatabaseErrorLogAt > DATABASE_ERROR_LOG_COOLDOWN_MS ||
    message !== lastDatabaseErrorMessage

  if (!shouldLog) return

  lastDatabaseErrorLogAt = now
  lastDatabaseErrorMessage = message

  console.error(
    `[database] ${routeName}: ${message}. Check DATABASE_URL / DIRECT_URL and ensure the Supabase project is active.`
  )
}

export function createRouteErrorResponse(routeName: string, error: unknown) {
  if (isDatabaseConnectionError(error)) {
    logDatabaseError(routeName, error)

    return NextResponse.json(
      {
        error: 'Database unavailable',
        code: 'DATABASE_UNAVAILABLE',
        message:
          process.env.NODE_ENV === 'development'
            ? 'Koneksi database gagal. Periksa DATABASE_URL / DIRECT_URL atau pastikan project Supabase masih aktif.'
            : 'Layanan database sedang tidak tersedia.',
      },
      { status: 503 }
    )
  }

  console.error(`${routeName}:`, error)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}