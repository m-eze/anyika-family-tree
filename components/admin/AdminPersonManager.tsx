'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface PersonSummary {
  id: string
  name: string
  lineageCode: string | null
  isDeceased: boolean
  occupation: string | null
  location: string | null
}

interface NewPersonForm {
  name: string
  lineageCode: string
  gender: string
  isDeceased: boolean
}

const EMPTY_FORM: NewPersonForm = {
  name: '',
  lineageCode: '',
  gender: '',
  isDeceased: false,
}

export default function AdminPersonManager({
  initialPersons,
}: {
  initialPersons: PersonSummary[]
}) {
  const router = useRouter()
  const [persons, setPersons] = useState(initialPersons)
  const [filter, setFilter] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const filtered = persons.filter(
    (p) =>
      p.name.toLowerCase().includes(filter.toLowerCase()) ||
      (p.lineageCode?.toLowerCase() ?? '').includes(filter.toLowerCase())
  )

  const set = (field: keyof NewPersonForm, value: string | boolean) =>
    setForm((f) => ({ ...f, [field]: value }))

  async function handleAddPerson(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const res = await fetch('/api/persons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        lineageCode: form.lineageCode || null,
        gender: form.gender || null,
        isDeceased: form.isDeceased,
      }),
    })

    if (res.ok) {
      const person = await res.json()
      setPersons((prev) => [
        ...prev,
        {
          id: person.id,
          name: person.name,
          lineageCode: person.lineageCode,
          isDeceased: person.isDeceased,
          occupation: null,
          location: null,
        },
      ].sort((a, b) => (a.lineageCode ?? '').localeCompare(b.lineageCode ?? '')))
      setForm(EMPTY_FORM)
      setShowAddForm(false)
      router.refresh()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Failed to add person')
    }
    setSaving(false)
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}" from the family tree? This cannot be undone.`)) return

    const res = await fetch(`/api/persons/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setPersons((prev) => prev.filter((p) => p.id !== id))
      router.refresh()
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center">
        <input
          type="text"
          placeholder="Search by name or code..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
        />
        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + Add Person
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddPerson}
          className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3"
        >
          <h3 className="font-semibold text-blue-800 text-sm">New Family Member</h3>
          {error && (
            <div className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded">{error}</div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Lineage Code</label>
              <input
                type="text"
                value={form.lineageCode}
                onChange={(e) => set('lineageCode', e.target.value)}
                placeholder="e.g. FA-1.1"
                className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => set('gender', e.target.value)}
                className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
              >
                <option value="">-</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.isDeceased}
                  onChange={(e) => set('isDeceased', e.target.checked)}
                  className="w-4 h-4"
                />
                Deceased
              </label>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-1.5 rounded-lg disabled:opacity-50"
            >
              {saving ? 'Adding...' : 'Add'}
            </button>
            <button
              type="button"
              onClick={() => { setShowAddForm(false); setForm(EMPTY_FORM); setError('') }}
              className="text-gray-500 hover:text-gray-700 text-sm px-3 py-1.5"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Code</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((p) => (
                <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${p.isDeceased ? 'opacity-70' : ''}`}>
                  <td className="px-4 py-2.5 font-mono text-xs text-blue-600">
                    {p.lineageCode ?? '—'}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-gray-900">
                    {p.name}
                    {p.isDeceased && <span className="ml-1 text-gray-400 text-xs">†</span>}
                  </td>
                  <td className="px-4 py-2.5 text-gray-500 text-xs">
                    {p.occupation ?? ''}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex gap-2 justify-end">
                      <Link
                        href={`/members/${p.id}/edit`}
                        className="text-blue-600 hover:text-blue-800 text-xs"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(p.id, p.name)}
                        className="text-red-400 hover:text-red-600 text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">No results</div>
          )}
        </div>
      </div>
    </div>
  )
}
