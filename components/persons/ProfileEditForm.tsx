'use client'

import { useState, useRef, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface Person {
  id: string
  name: string
  lineageCode: string | null
  bio: string | null
  occupation: string | null
  location: string | null
  hometown: string | null
  email: string | null
  phone: string | null
  photoUrl: string | null
  isDeceased: boolean
  gender: string | null
  birthYear: number | null
  deathYear: number | null
  aliases: string | null
}

interface ParentOption {
  id: string
  name: string
  lineageCode: string | null
  isDeceased: boolean
}

interface ProfileEditFormProps {
  person: Person
  isAdmin: boolean
  allPersons?: ParentOption[]
  initialParents?: ParentOption[]
  initialSpouses?: ParentOption[]
}

// Derive the next available child code for a given parent code.
// FA       → FA-1, FA-2 …   (dash separator for root-level)
// FA-1     → FA-1.1, FA-1.2 … (dot separator thereafter)
function computeSuggestedCode(
  parentCode: string,
  existingCodes: (string | null)[],
  selfId?: string,
  allPersons?: ParentOption[]
): string {
  const sep = parentCode.includes('-') ? '.' : '-'
  const prefix = parentCode + sep
  const takenNums = existingCodes
    .filter((c): c is string => c !== null && c.startsWith(prefix))
    .map((c) => c.slice(prefix.length))
    .filter((suffix) => /^\d+$/.test(suffix))
    .map(Number)
  const next = takenNums.length > 0 ? Math.max(...takenNums) + 1 : 1
  void selfId
  void allPersons
  return prefix + next
}

// ─── Parent search combobox ───────────────────────────────────────────────────

interface ComboboxProps {
  allPersons: ParentOption[]
  excludeIds: Set<string>
  onSelect: (p: ParentOption) => void
  disabled?: boolean
  placeholder?: string
}

function PersonCombobox({
  allPersons,
  excludeIds,
  onSelect,
  disabled,
  placeholder = 'Type a name or lineage code to search…',
}: ComboboxProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const filtered = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return allPersons
      .filter(
        (p) =>
          !excludeIds.has(p.id) &&
          (p.name.toLowerCase().includes(q) ||
            (p.lineageCode?.toLowerCase() ?? '').includes(q))
      )
      .slice(0, 8)
  }, [allPersons, excludeIds, query])

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none disabled:bg-gray-50 disabled:text-gray-400"
      />
      {open && query.trim() && filtered.length > 0 && (
        <ul className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-y-auto max-h-52">
          {filtered.map((p) => (
            <li
              key={p.id}
              onMouseDown={() => {
                onSelect(p)
                setQuery('')
                setOpen(false)
              }}

              className="flex items-center gap-2 px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm"
            >
              <div
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  p.isDeceased ? 'bg-gray-400' : 'bg-blue-400'
                }`}
              />
              <span className="flex-1 min-w-0 truncate">{p.name}</span>
              {p.lineageCode && (
                <span className="text-xs font-mono text-blue-500 flex-shrink-0">
                  {p.lineageCode}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {open && query.trim() && filtered.length === 0 && (
        <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow px-3 py-2 text-sm text-gray-400">
          No matches found
        </div>
      )}
    </div>
  )
}

// ─── Main form ────────────────────────────────────────────────────────────────

export default function ProfileEditForm({
  person,
  isAdmin,
  allPersons = [],
  initialParents = [],
  initialSpouses = [],
}: ProfileEditFormProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [addingParent, setAddingParent] = useState(false)
  const [addingSpouse, setAddingSpouse] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    name: person.name,
    lineageCode: person.lineageCode ?? '',
    aliases: person.aliases ?? '',
    bio: person.bio ?? '',
    occupation: person.occupation ?? '',
    location: person.location ?? '',
    hometown: person.hometown ?? '',
    email: person.email ?? '',
    phone: person.phone ?? '',
    photoUrl: person.photoUrl ?? '',
    isDeceased: person.isDeceased,
    gender: person.gender ?? '',
    birthYear: person.birthYear?.toString() ?? '',
    deathYear: person.deathYear?.toString() ?? '',
  })

  const [currentParents, setCurrentParents] = useState<ParentOption[]>(initialParents)
  const [currentSpouses, setCurrentSpouses] = useState<ParentOption[]>(initialSpouses)
  const [suggestedCode, setSuggestedCode] = useState<string | null>(null)

  const set = (field: keyof typeof form, value: string | boolean) =>
    setForm((f) => ({ ...f, [field]: value }))

  // Recompute the code suggestion whenever parents change
  useEffect(() => {
    const parentWithCode = currentParents.find((p) => p.lineageCode)
    if (parentWithCode?.lineageCode) {
      const siblingSafeCodes = allPersons
        .filter((p) => p.id !== person.id)
        .map((p) => p.lineageCode)
      setSuggestedCode(
        computeSuggestedCode(parentWithCode.lineageCode, siblingSafeCodes)
      )
    } else {
      setSuggestedCode(null)
    }
  }, [currentParents, allPersons, person.id])

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const fd = new FormData()
    fd.append('file', file)
    fd.append('personId', person.id)
    fd.append('setAsProfile', 'true')
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (res.ok) {
      const data = await res.json()
      set('photoUrl', data.url)
    } else {
      setError('Photo upload failed')
    }
    setUploading(false)
  }

  async function addParent(p: ParentOption) {
    setAddingParent(true)
    setError('')
    const res = await fetch(`/api/persons/${person.id}/relationships`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'parent', targetId: p.id }),
    })
    if (res.ok) {
      setCurrentParents((prev) => [...prev, p])
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Failed to add parent')
    }
    setAddingParent(false)
  }

  async function removeParent(p: ParentOption) {
    setError('')
    const res = await fetch(`/api/persons/${person.id}/relationships`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'parent', targetId: p.id }),
    })
    if (res.ok) {
      setCurrentParents((prev) => prev.filter((x) => x.id !== p.id))
    } else {
      setError('Failed to remove parent')
    }
  }

  async function addSpouse(p: ParentOption) {
    setAddingSpouse(true)
    setError('')
    const res = await fetch(`/api/persons/${person.id}/relationships`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'spouse', targetId: p.id }),
    })
    if (res.ok) {
      setCurrentSpouses((prev) => [...prev, p])
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Failed to add spouse')
    }
    setAddingSpouse(false)
  }

  async function removeSpouse(p: ParentOption) {
    setError('')
    const res = await fetch(`/api/persons/${person.id}/relationships`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'spouse', targetId: p.id }),
    })
    if (res.ok) {
      setCurrentSpouses((prev) => prev.filter((x) => x.id !== p.id))
    } else {
      setError('Failed to remove spouse')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const payload: Record<string, unknown> = {
      bio: form.bio || null,
      occupation: form.occupation || null,
      location: form.location || null,
      email: form.email || null,
      phone: form.phone || null,
      photoUrl: form.photoUrl || null,
    }

    if (isAdmin) {
      payload.name = form.name
      payload.lineageCode = form.lineageCode || null
      payload.aliases = form.aliases || null
      payload.isDeceased = form.isDeceased
      payload.gender = form.gender || null
      payload.birthYear = form.birthYear ? parseInt(form.birthYear) : null
      payload.deathYear = form.deathYear ? parseInt(form.deathYear) : null
      payload.hometown = form.hometown || null
    }

    const res = await fetch(`/api/persons/${person.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      setSuccess('Profile updated successfully!')
      router.refresh()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Save failed')
    }
    setSaving(false)
  }

  const excludeParentIds = useMemo(
    () => new Set([person.id, ...currentParents.map((p) => p.id)]),
    [person.id, currentParents]
  )

  const excludeSpouseIds = useMemo(
    () => new Set([person.id, ...currentSpouses.map((p) => p.id)]),
    [person.id, currentSpouses]
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {success}
        </div>
      )}

      {/* Photo */}
      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="font-semibold text-gray-700 mb-4">Profile Photo</h2>
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-blue-50 border-2 border-blue-100 flex items-center justify-center flex-shrink-0">
            {form.photoUrl ? (
              <Image
                src={form.photoUrl}
                alt={person.name}
                width={80}
                height={80}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-xl font-bold text-blue-300">
                {person.name.substring(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {uploading ? 'Uploading…' : 'Upload Photo'}
            </button>
          </div>
        </div>
      </div>

      {/* Admin — Identity */}
      {isAdmin && (
        <div className="bg-white rounded-xl shadow p-5 space-y-4">
          <h2 className="font-semibold text-gray-700">Identity</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lineage Code
              </label>
              <input
                type="text"
                value={form.lineageCode}
                onChange={(e) => set('lineageCode', e.target.value)}
                placeholder="e.g. FA-1.1"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none font-mono"
              />
              {suggestedCode && suggestedCode !== form.lineageCode && (
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-xs text-blue-600">
                    Suggested:{' '}
                    <code className="font-mono bg-blue-50 px-1 rounded">
                      {suggestedCode}
                    </code>
                  </span>
                  <button
                    type="button"
                    onClick={() => set('lineageCode', suggestedCode)}
                    className="text-xs text-blue-600 hover:text-blue-800 underline"
                  >
                    Use
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Aliases</label>
            <input
              type="text"
              value={form.aliases}
              onChange={(e) => set('aliases', e.target.value)}
              placeholder="Comma-separated alternative names"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => set('gender', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
              >
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Birth Year</label>
              <input
                type="number"
                value={form.birthYear}
                onChange={(e) => set('birthYear', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Death Year</label>
              <input
                type="number"
                value={form.deathYear}
                onChange={(e) => set('deathYear', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isDeceased"
              checked={form.isDeceased}
              onChange={(e) => set('isDeceased', e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="isDeceased" className="text-sm text-gray-700">
              Deceased
            </label>
          </div>
        </div>
      )}

      {/* Admin — Relationships */}
      {isAdmin && (
        <div className="bg-white rounded-xl shadow p-5 space-y-4">
          <h2 className="font-semibold text-gray-700">Parent Relationships</h2>

          {/* Current parents */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">
              Current parents
            </p>
            {currentParents.length === 0 ? (
              <p className="text-sm text-gray-400 italic">None assigned</p>
            ) : (
              <ul className="space-y-1.5">
                {currentParents.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center gap-3 px-3 py-2 bg-blue-50 rounded-lg"
                  >
                    <div
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        p.isDeceased ? 'bg-gray-400' : 'bg-blue-400'
                      }`}
                    />
                    <span className="text-sm flex-1 min-w-0 truncate font-medium">
                      {p.name}
                    </span>
                    {p.lineageCode && (
                      <span className="text-xs font-mono text-blue-600 flex-shrink-0">
                        {p.lineageCode}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeParent(p)}
                      className="text-gray-300 hover:text-red-500 transition-colors text-sm ml-1 flex-shrink-0"
                      title="Remove parent"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Add parent */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">
              Add a parent
            </p>
            <PersonCombobox
              allPersons={allPersons}
              excludeIds={excludeParentIds}
              onSelect={addParent}
              disabled={addingParent}
              placeholder="Search by name or lineage code…"
            />
            {addingParent && (
              <p className="text-xs text-blue-500 mt-1">Adding…</p>
            )}
            <p className="text-xs text-gray-400 mt-1.5">
              Selecting a parent with a lineage code will suggest a code for this person.
            </p>
          </div>
        </div>
      )}

      {/* Admin — Spouse */}
      {isAdmin && (
        <div className="bg-white rounded-xl shadow p-5 space-y-4">
          <h2 className="font-semibold text-gray-700">Spouse(s)</h2>

          {/* Current spouses */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">
              Current spouse(s)
            </p>
            {currentSpouses.length === 0 ? (
              <p className="text-sm text-gray-400 italic">None assigned</p>
            ) : (
              <ul className="space-y-1.5">
                {currentSpouses.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center gap-3 px-3 py-2 bg-pink-50 rounded-lg"
                  >
                    <div
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        p.isDeceased ? 'bg-gray-400' : 'bg-pink-400'
                      }`}
                    />
                    <span className="text-sm flex-1 min-w-0 truncate font-medium">
                      {p.name}
                    </span>
                    {p.lineageCode && (
                      <span className="text-xs font-mono text-pink-600 flex-shrink-0">
                        {p.lineageCode}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeSpouse(p)}
                      className="text-gray-300 hover:text-red-500 transition-colors text-sm ml-1 flex-shrink-0"
                      title="Remove spouse"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Add spouse */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">
              Add a spouse
            </p>
            <PersonCombobox
              allPersons={allPersons}
              excludeIds={excludeSpouseIds}
              onSelect={addSpouse}
              disabled={addingSpouse}
              placeholder="Search by name or lineage code…"
            />
            {addingSpouse && (
              <p className="text-xs text-pink-500 mt-1">Adding…</p>
            )}
          </div>
        </div>
      )}

      {/* Profile info — editable by all */}
      <div className="bg-white rounded-xl shadow p-5 space-y-4">
        <h2 className="font-semibold text-gray-700">Profile Info</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            value={form.bio}
            onChange={(e) => set('bio', e.target.value)}
            rows={4}
            placeholder="Write a short bio…"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
            <input
              type="text"
              value={form.occupation}
              onChange={(e) => set('occupation', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Current Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              placeholder="City, Country"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-gray-300 text-gray-700 font-semibold px-6 py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
