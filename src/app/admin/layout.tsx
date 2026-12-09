import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'
import { getServerUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isAdminUser } from '@/lib/admin'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const jwtUser = await getServerUser()

  if (!jwtUser) {
    redirect('/login?next=/admin')
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: jwtUser.userId },
    select: { id: true, email: true },
  })

  if (!isAdminUser(dbUser)) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 lg:grid-cols-[260px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <AdminSidebar />
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}
