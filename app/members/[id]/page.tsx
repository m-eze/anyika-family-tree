import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Image from 'next/image'
import Link from 'next/link'

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      photos: { orderBy: { createdAt: 'desc' } },
      childRelationships: {
        include: { child: { select: { id: true, name: true, isDeceased: true, photoUrl: true } } },
      },
      parentRelationships: {
        include: { parent: { select: { id: true, name: true, isDeceased: true, photoUrl: true } } },
      },
      spouseRel1: {
        include: { person2: { select: { id: true, name: true, isDeceased: true, photoUrl: true } } },
      },
      spouseRel2: {
        include: { person1: { select: { id: true, name: true, isDeceased: true, photoUrl: true } } },
      },
    },
  })

  if (!person) notFound()

  const canEdit =
    session?.user?.role === 'admin' ||
    (session?.user?.approved && session.user.personId === id)

  const parents = person.parentRelationships.map((r) => r.parent)
  const children = person.childRelationships.map((r) => r.child)
  const spouses = [
    ...person.spouseRel1.map((r) => r.person2),
    ...person.spouseRel2.map((r) => r.person1),
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <div className="flex gap-6 items-start">
          <div className="shrink-0">
            {person.photoUrl ? (
              <Image
                src={person.photoUrl}
                alt={person.name}
                width={120}
                height={120}
                className="rounded-full w-28 h-28 object-cover border-4 border-blue-100"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-blue-50 border-4 border-blue-100 flex items-center justify-center">
                <span className="text-3xl font-bold text-blue-300">
                  {person.name.substring(0, 2).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{person.name}</h1>
                {person.lineageCode && (
                  <span className="text-sm text-blue-600 font-mono">{person.lineageCode}</span>
                )}
              </div>
              {canEdit && (
                <Link
                  href={`/members/${id}/edit`}
                  className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-1.5 rounded-lg transition-colors"
                >
                  Edit Profile
                </Link>
              )}
            </div>

            {person.aliases && (
              <p className="text-sm text-gray-500 mt-1 italic">Also: {person.aliases}</p>
            )}

            {person.isDeceased && (
              <span className="inline-block mt-2 px-3 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
                † Deceased{person.deathYear ? ` (${person.deathYear})` : ''}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">Details</h2>
          <dl className="space-y-2 text-sm">
            {person.birthYear && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Born</dt>
                <dd>{person.birthYear}</dd>
              </div>
            )}
            {person.occupation && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Occupation</dt>
                <dd>{person.occupation}</dd>
              </div>
            )}
            {person.location && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Location</dt>
                <dd>{person.location}</dd>
              </div>
            )}
            {person.hometown && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Hometown</dt>
                <dd>{person.hometown}</dd>
              </div>
            )}
            {person.gender && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Gender</dt>
                <dd className="capitalize">{person.gender}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Contact (only shown if person has email/phone and viewer is authenticated) */}
        {session && (person.email || person.phone) && (
          <div className="bg-white rounded-xl shadow p-5">
            <h2 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">Contact</h2>
            <dl className="space-y-2 text-sm">
              {person.email && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Email</dt>
                  <dd>
                    <a href={`mailto:${person.email}`} className="text-blue-600 hover:underline">
                      {person.email}
                    </a>
                  </dd>
                </div>
              )}
              {person.phone && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Phone</dt>
                  <dd>{person.phone}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>

      {/* Bio */}
      {person.bio && (
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <h2 className="font-bold text-gray-700 mb-2 text-sm uppercase tracking-wide">About</h2>
          <p className="text-gray-700 text-sm leading-relaxed">{person.bio}</p>
        </div>
      )}

      {/* Family connections */}
      <div className="bg-white rounded-xl shadow p-5 mb-6">
        <h2 className="font-bold text-gray-700 mb-4 text-sm uppercase tracking-wide">Family</h2>
        <div className="space-y-4">
          {parents.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 mb-2">Parents</p>
              <div className="flex flex-wrap gap-2">
                {parents.map((p) => (
                  <Link
                    key={p.id}
                    href={`/members/${p.id}`}
                    className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5 text-sm transition-colors"
                  >
                    <span className={p.isDeceased ? 'text-gray-400' : 'text-gray-700'}>
                      {p.name}
                      {p.isDeceased ? ' †' : ''}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {spouses.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 mb-2">Spouse(s)</p>
              <div className="flex flex-wrap gap-2">
                {spouses.map((p) => (
                  <Link
                    key={p.id}
                    href={`/members/${p.id}`}
                    className="flex items-center gap-2 bg-yellow-50 hover:bg-yellow-100 border border-yellow-200 rounded-lg px-3 py-1.5 text-sm transition-colors"
                  >
                    {p.name}{p.isDeceased ? ' †' : ''}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {children.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 mb-2">Children</p>
              <div className="flex flex-wrap gap-2">
                {children.map((p) => (
                  <Link
                    key={p.id}
                    href={`/members/${p.id}`}
                    className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg px-3 py-1.5 text-sm transition-colors"
                  >
                    {p.name}{p.isDeceased ? ' †' : ''}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Photo gallery */}
      {person.photos.length > 0 && (
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4 text-sm uppercase tracking-wide">Photos</h2>
          <div className="grid grid-cols-3 gap-3">
            {person.photos.map((photo) => (
              <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden">
                <Image
                  src={photo.url}
                  alt={photo.caption ?? person.name}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
