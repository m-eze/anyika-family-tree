import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import PendingUsersTable from '@/components/admin/PendingUsersTable'
import AllUsersTable from '@/components/admin/AllUsersTable'
import AdminPersonManager from '@/components/admin/AdminPersonManager'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    redirect('/')
  }

  const [pendingUsers, approvedUsers, allPersons] = await Promise.all([
    prisma.user.findMany({
      where: { approved: false },
      include: { person: { select: { id: true, name: true, lineageCode: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.findMany({
      where: { approved: true },
      include: { person: { select: { id: true, name: true, lineageCode: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.person.findMany({
      select: {
        id: true,
        name: true,
        lineageCode: true,
        isDeceased: true,
        occupation: true,
        location: true,
      },
      orderBy: { lineageCode: 'asc' },
    }),
  ])

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>

      <section>
        <h2 className="text-lg font-bold text-gray-800 mb-4">
          Pending Approvals
          {pendingUsers.length > 0 && (
            <span className="ml-2 bg-red-100 text-red-700 text-sm px-2 py-0.5 rounded-full">
              {pendingUsers.length}
            </span>
          )}
        </h2>
        <PendingUsersTable initialUsers={pendingUsers} />
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-800 mb-4">
          Registered Members ({approvedUsers.length})
        </h2>
        <AllUsersTable initialUsers={approvedUsers} />
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-800 mb-4">
          Family Members ({allPersons.length})
        </h2>
        <AdminPersonManager initialPersons={allPersons} />
      </section>
    </div>
  )
}
