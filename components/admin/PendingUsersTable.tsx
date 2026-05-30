'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface PendingUser {
  id: string
  email: string
  name: string | null
  createdAt: Date | string
  person: {
    id: string
    name: string
    lineageCode: string | null
  } | null
}

export default function PendingUsersTable({ initialUsers }: { initialUsers: PendingUser[] }) {
  const router = useRouter()
  const [users, setUsers] = useState(initialUsers)
  const [loading, setLoading] = useState<string | null>(null)

  async function handleApprove(userId: string, approve: boolean) {
    setLoading(userId)
    const res = await fetch(`/api/users/${userId}/approve`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approved: approve }),
    })
    if (res.ok) {
      setUsers((u) => u.filter((x) => x.id !== userId))
      router.refresh()
    }
    setLoading(null)
  }

  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
        No pending approvals
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left">User</th>
            <th className="px-4 py-3 text-left">Linked Member</th>
            <th className="px-4 py-3 text-left">Registered</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users.map((user) => (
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
                      <div className="text-gray-400 text-xs">{user.person.lineageCode}</div>
                    )}
                  </div>
                ) : (
                  <span className="text-gray-300 italic">Not linked</span>
                )}
              </td>
              <td className="px-4 py-3 text-gray-500">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => handleApprove(user.id, true)}
                    disabled={loading === user.id}
                    className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApprove(user.id, false)}
                    disabled={loading === user.id}
                    className="bg-red-100 hover:bg-red-200 text-red-700 text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
