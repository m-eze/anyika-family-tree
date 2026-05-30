'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'

interface ApprovedUser {
  id: string
  email: string
  name: string | null
  role: string
  createdAt: Date | string
  person: {
    id: string
    name: string
    lineageCode: string | null
  } | null
}

export default function AllUsersTable({ initialUsers }: { initialUsers: ApprovedUser[] }) {
  const { data: session } = useSession()
  const [users, setUsers] = useState(initialUsers)
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function toggleRole(userId: string, currentRole: string) {
    const newRole = currentRole === 'admin' ? 'member' : 'admin'
    setLoading(userId)
    setError(null)
    const res = await fetch(`/api/users/${userId}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    })
    if (res.ok) {
      const updated = await res.json()
      setUsers((u) => u.map((x) => x.id === userId ? { ...x, role: updated.role } : x))
    } else {
      const data = await res.json()
      setError(data.error ?? 'Failed to update role')
    }
    setLoading(null)
  }

  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
        No registered members
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
          {error}
        </div>
      )}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Linked Member</th>
              <th className="px-4 py-3 text-left">Joined</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((user) => {
              const isSelf = user.id === session?.user?.id
              const isAdmin = user.role === 'admin'
              return (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{user.name ?? '(no name)'}</div>
                    <div className="text-gray-500 text-xs">{user.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    {user.person ? (
                      <div>
                        <div className="text-gray-800">{user.person.name}</div>
                        {user.person.lineageCode && (
                          <div className="text-gray-400 text-xs font-mono">{user.person.lineageCode}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-300 italic">Not linked</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={[
                      'inline-block text-xs font-semibold px-2 py-0.5 rounded-full',
                      isAdmin
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-500',
                    ].join(' ')}>
                      {isAdmin ? 'Admin' : 'Member'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isSelf ? (
                      <span className="text-xs text-gray-300 italic">you</span>
                    ) : (
                      <button
                        onClick={() => toggleRole(user.id, user.role)}
                        disabled={loading === user.id}
                        className={[
                          'text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50',
                          isAdmin
                            ? 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            : 'bg-blue-600 hover:bg-blue-700 text-white',
                        ].join(' ')}
                      >
                        {loading === user.id
                          ? '…'
                          : isAdmin
                          ? 'Revoke Admin'
                          : 'Make Admin'}
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
