'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import type { PersonNode } from '@/lib/types'

interface TreeSidebarProps {
  person: PersonNode | null
  onClose: () => void
}

export default function TreeSidebar({ person, onClose }: TreeSidebarProps) {
  const { data: session } = useSession()
  const canEdit =
    session?.user?.role === 'admin' ||
    (session?.user?.approved && session?.user?.personId === person?.id)

  if (!person) return null

  return (
    <div className="absolute top-0 right-0 h-full w-80 bg-white shadow-2xl border-l border-gray-200 z-10 overflow-y-auto">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 truncate">{person.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none"
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* Photo */}
        <div className="flex justify-center mb-4">
          {person.photoUrl ? (
            <Image
              src={person.photoUrl}
              alt={person.name}
              width={120}
              height={120}
              className="rounded-full w-24 h-24 object-cover border-4 border-blue-100"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-blue-50 border-4 border-blue-100 flex items-center justify-center">
              <span className="text-2xl font-bold text-blue-400">
                {person.name.substring(0, 2).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-3 text-sm">
          {person.lineageCode && (
            <div>
              <span className="font-semibold text-gray-500">Code:</span>{' '}
              <span className="text-blue-600">{person.lineageCode}</span>
            </div>
          )}

          {person.aliases && (
            <div>
              <span className="font-semibold text-gray-500">Also known as:</span>{' '}
              <span>{person.aliases}</span>
            </div>
          )}

          {person.isDeceased && (
            <div className="inline-block px-2 py-0.5 bg-gray-100 rounded text-gray-500 text-xs">
              † Deceased{person.deathYear ? ` (${person.deathYear})` : ''}
            </div>
          )}

          {person.birthYear && !person.isDeceased && (
            <div>
              <span className="font-semibold text-gray-500">Born:</span> {person.birthYear}
            </div>
          )}

          {person.occupation && (
            <div>
              <span className="font-semibold text-gray-500">Occupation:</span>{' '}
              <span>{person.occupation}</span>
            </div>
          )}

          {person.location && (
            <div>
              <span className="font-semibold text-gray-500">Location:</span>{' '}
              <span>{person.location}</span>
            </div>
          )}

          {person.hometown && (
            <div>
              <span className="font-semibold text-gray-500">Hometown:</span>{' '}
              <span>{person.hometown}</span>
            </div>
          )}

          {person.bio && (
            <div>
              <p className="font-semibold text-gray-500 mb-1">Bio:</p>
              <p className="text-gray-700 text-xs leading-relaxed">{person.bio}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-2">
          <Link
            href={`/members/${person.id}`}
            className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
          >
            View Full Profile
          </Link>
          {canEdit && (
            <Link
              href={`/members/${person.id}/edit`}
              className="block w-full text-center border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Edit Profile
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
