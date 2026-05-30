import { notFound, redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import ProfileEditForm from '@/components/persons/ProfileEditForm'

export default async function EditProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  if (!session) redirect('/auth/login')

  const isAdmin = session.user.role === 'admin'
  const isOwnProfile = session.user.approved && session.user.personId === id

  if (!isAdmin && !isOwnProfile) {
    redirect(`/members/${id}`)
  }

  const personSelect = { id: true, name: true, lineageCode: true, isDeceased: true } as const

  const [person, allPersons] = await Promise.all([
    prisma.person.findUnique({
      where: { id },
      include: {
        parentRelationships: {
          include: { parent: { select: personSelect } },
        },
        spouseRel1: {
          include: { person2: { select: personSelect } },
        },
        spouseRel2: {
          include: { person1: { select: personSelect } },
        },
      },
    }),
    isAdmin
      ? prisma.person.findMany({
          where: { id: { not: id } },
          select: personSelect,
          orderBy: { lineageCode: 'asc' },
        })
      : Promise.resolve([] as { id: string; name: string; lineageCode: string | null; isDeceased: boolean }[]),
  ])

  if (!person) notFound()

  const initialParents = person.parentRelationships.map((r) => r.parent)
  const initialSpouses = [
    ...person.spouseRel1.map((r) => r.person2),
    ...person.spouseRel2.map((r) => r.person1),
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>
        <p className="text-gray-500 text-sm mt-1">{person.name}</p>
      </div>
      <ProfileEditForm
        person={person}
        isAdmin={isAdmin}
        allPersons={allPersons}
        initialParents={initialParents}
        initialSpouses={initialSpouses}
      />
    </div>
  )
}
