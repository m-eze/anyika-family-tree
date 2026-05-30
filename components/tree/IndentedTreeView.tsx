'use client'

import { useState, useMemo } from 'react'
import type { PersonNode } from '@/lib/types'
import TreeSidebar from './TreeSidebar'

interface HierarchyNode {
  person: PersonNode
  code: string
  children: HierarchyNode[]
  spouses: PersonNode[]
}

function isSpouseCode(code: string): boolean {
  return /-s\d+$/.test(code)
}

function getPartnerCode(spouseCode: string): string {
  return spouseCode.replace(/-s\d+$/, '')
}

function getParentCode(code: string): string | null {
  const ancMatch = code.match(/^A-(\d+)$/)
  if (ancMatch) {
    const n = parseInt(ancMatch[1])
    return n > 1 ? `A-${n - 1}` : null
  }
  const dotIdx = code.lastIndexOf('.')
  if (dotIdx !== -1) return code.substring(0, dotIdx)
  const dashIdx = code.lastIndexOf('-')
  if (dashIdx !== -1) return code.substring(0, dashIdx)
  return null
}

function countAll(node: HierarchyNode): number {
  return 1 + node.children.reduce((s, c) => s + countAll(c), 0)
}

function buildHierarchy(persons: PersonNode[]): HierarchyNode[] {
  const withCode = persons.filter((p) => p.lineageCode)

  const regular = withCode.filter((p) => !isSpouseCode(p.lineageCode!))
  const spousePersons = withCode.filter((p) => isSpouseCode(p.lineageCode!))

  // partnerCode → sorted list of spouses
  const spouseMap = new Map<string, PersonNode[]>()
  for (const sp of spousePersons) {
    const partnerCode = getPartnerCode(sp.lineageCode!)
    if (!spouseMap.has(partnerCode)) spouseMap.set(partnerCode, [])
    spouseMap.get(partnerCode)!.push(sp)
  }

  const sorted = [...regular].sort((a, b) => {
    const aCode = a.lineageCode!
    const bCode = b.lineageCode!
    const depth = (c: string) => /^A-\d+$/.test(c) ? 0 : (c.match(/[.\-]/g) ?? []).length
    const aDepth = depth(aCode)
    const bDepth = depth(bCode)
    return aDepth !== bDepth ? aDepth - bDepth : aCode.localeCompare(bCode)
  })

  const codeMap = new Map<string, HierarchyNode>()
  const roots: HierarchyNode[] = []

  for (const person of sorted) {
    const code = person.lineageCode!
    const node: HierarchyNode = {
      person,
      code,
      children: [],
      spouses: spouseMap.get(code) ?? [],
    }
    codeMap.set(code, node)
    const parentCode = getParentCode(code)
    if (parentCode && codeMap.has(parentCode)) {
      codeMap.get(parentCode)!.children.push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
}

function collectMatchedCodes(roots: HierarchyNode[], query: string): Set<string> {
  const q = query.toLowerCase()
  const matched = new Set<string>()

  function visit(node: HierarchyNode) {
    const p = node.person
    if (
      p.name.toLowerCase().includes(q) ||
      (p.aliases?.toLowerCase() ?? '').includes(q) ||
      node.code.toLowerCase().includes(q) ||
      node.spouses.some((s) => s.name.toLowerCase().includes(q))
    ) {
      matched.add(node.code)
    }
    node.children.forEach(visit)
  }
  roots.forEach(visit)
  return matched
}

function collectAncestorCodes(matchedCodes: Set<string>): Set<string> {
  const ancestors = new Set<string>()
  matchedCodes.forEach((code) => {
    let cur = getParentCode(code)
    while (cur) {
      ancestors.add(cur)
      cur = getParentCode(cur)
    }
  })
  return ancestors
}

const BRANCH_NAMES: Record<string, string> = {
  'A-1': 'Ancestral Line',
  FA: 'Madueke / Ezeonyeasi',
  FB: 'Chiegesiokwu',
  FC: 'Mbalisi',
}

interface RowProps {
  node: HierarchyNode
  depth: number
  selectedId: string | null
  onSelect: (p: PersonNode) => void
  matchedCodes: Set<string> | null
  ancestorCodes: Set<string>
  isRoot?: boolean
}

function TreeRow({
  node,
  depth,
  selectedId,
  onSelect,
  matchedCodes,
  ancestorCodes,
  isRoot,
}: RowProps) {
  const [manualExpanded, setManualExpanded] = useState<boolean | null>(null)
  const hasChildren = node.children.length > 0
  const p = node.person

  const forceOpen =
    ancestorCodes.has(node.code) || (matchedCodes?.has(node.code) ?? false)
  const defaultOpen = depth < 2
  const open = manualExpanded ?? (matchedCodes !== null ? forceOpen : defaultOpen)

  const isMatch = matchedCodes?.has(node.code) ?? false
  const isDimmed =
    matchedCodes !== null && !isMatch && !ancestorCodes.has(node.code)
  const isSelected = selectedId === p.id

  const INDENT = 20

  return (
    <div className={isDimmed ? 'opacity-25' : undefined}>
      <div
        onClick={() => onSelect(p)}
        className={[
          'flex items-center gap-2 pr-3 cursor-pointer transition-colors select-none',
          isRoot ? 'py-2' : 'py-1.5',
          isSelected
            ? 'bg-blue-900/40 border-l-2 border-blue-400'
            : 'hover:bg-slate-800 border-l-2 border-transparent',
        ].join(' ')}
        style={{ paddingLeft: 8 + depth * INDENT }}
      >
        {hasChildren ? (
          <button
            className="w-4 h-4 flex-shrink-0 text-slate-500 hover:text-slate-200 text-[10px] flex items-center justify-center"
            onClick={(e) => {
              e.stopPropagation()
              setManualExpanded(!open)
            }}
          >
            {open ? '▾' : '▸'}
          </button>
        ) : (
          <span className="w-4 h-4 flex-shrink-0" />
        )}

        <div
          className={[
            'w-2 h-2 rounded-full flex-shrink-0',
            p.isDeceased
              ? 'bg-slate-600'
              : p.gender === 'female'
              ? 'bg-pink-400'
              : 'bg-blue-400',
          ].join(' ')}
        />

        <span
          className={[
            'truncate flex-1 min-w-0',
            isRoot
              ? 'text-sm font-semibold text-yellow-300'
              : p.isDeceased
              ? 'text-sm text-slate-400'
              : 'text-sm text-slate-100',
          ].join(' ')}
        >
          {p.name}
          {p.isDeceased && (
            <span className="text-slate-600 ml-1 font-normal">†</span>
          )}
          {node.spouses.length > 0 && (
            <span className="font-normal text-slate-500 ml-2 text-[11px]">
              {'⚭ '}
              {node.spouses.map((s, i) => (
                <span key={s.id}>
                  {i > 0 && ' · '}
                  <span
                    className={[
                      'cursor-pointer hover:text-slate-300',
                      s.isDeceased ? 'opacity-60' : '',
                    ].join(' ')}
                    onClick={(e) => { e.stopPropagation(); onSelect(s) }}
                  >
                    {s.name}
                    {s.isDeceased && '†'}
                  </span>
                </span>
              ))}
            </span>
          )}
        </span>

        <span className="hidden sm:inline text-[10px] font-mono text-blue-500/60 flex-shrink-0">
          {node.code}
        </span>

        {(p.birthYear || p.deathYear) && (
          <span className="text-[10px] text-slate-600 flex-shrink-0 ml-1">
            {p.birthYear ?? '?'}
            {p.isDeceased ? `–${p.deathYear ?? '?'}` : ''}
          </span>
        )}
      </div>

      {hasChildren && open && (
        <div
          className="border-l-2 border-slate-700/40"
          style={{ marginLeft: 8 + depth * INDENT + 12 }}
        >
          {node.children.map((child) => (
            <TreeRow
              key={child.code}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              matchedCodes={matchedCodes}
              ancestorCodes={ancestorCodes}
              isRoot={false}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface Props {
  persons: PersonNode[]
}

const ANCESTOR_NAMES = new Set([
  'Urualla-Mbiagu', 'Ezemeazu', 'Amaokwu', 'Umuezenneji', 'Umuezemenaha', 'Anyika',
])

export default function IndentedTreeView({ persons }: Props) {
  const [selectedPerson, setSelectedPerson] = useState<PersonNode | null>(null)
  const [search, setSearch] = useState('')

  const hierarchy = useMemo(() => buildHierarchy(persons), [persons])

  const lineageCount = useMemo(
    () => persons.filter((p) => p.lineageCode && !isSpouseCode(p.lineageCode)).length,
    [persons]
  )

  const matchedCodes = useMemo(() => {
    if (!search.trim()) return null
    return collectMatchedCodes(hierarchy, search.trim())
  }, [hierarchy, search])

  const ancestorCodes = useMemo(() => {
    if (!matchedCodes) return new Set<string>()
    return collectAncestorCodes(matchedCodes)
  }, [matchedCodes])

  return (
    <div className="absolute inset-0 flex bg-slate-900">
      {/* Tree panel */}
      <div className={`flex flex-col min-w-0 ${selectedPerson ? 'flex-1' : 'w-full'}`}>
        {/* Toolbar */}
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-700 flex-shrink-0">
          <div className="flex-1 relative">
            <svg
              className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-500 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search by name, code, alias or spouse…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-800 border border-slate-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="text-slate-400 hover:text-white text-sm px-1"
            >
              ✕
            </button>
          )}
          {matchedCodes !== null && (
            <span className="text-xs text-slate-500 flex-shrink-0">
              {matchedCodes.size} found
            </span>
          )}
          <span className="text-xs text-slate-600 flex-shrink-0 ml-1">
            {lineageCount} members
          </span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 px-4 py-1.5 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="text-[10px] text-slate-500">Living male</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-pink-400" />
            <span className="text-[10px] text-slate-500">Living female</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-slate-600" />
            <span className="text-[10px] text-slate-500">Deceased †</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-500">⚭ spouse (click to view)</span>
          </div>
          <span className="text-[10px] text-slate-600 ml-auto">Click a name to view details</span>
        </div>

        {/* Scrollable tree */}
        <div className="flex-1 overflow-y-auto py-2">
          {hierarchy.map((root, i) => (
            <div
              key={root.code}
              className={i > 0 ? 'mt-4 pt-3 border-t border-slate-800' : ''}
            >
              {/* Branch header */}
              <div className="flex items-center gap-2 px-4 pb-1.5">
                <span className="text-yellow-500 font-bold text-xs font-mono bg-yellow-500/10 px-1.5 py-0.5 rounded">
                  {root.code}
                </span>
                <span className="text-yellow-400/60 text-xs font-medium">
                  {BRANCH_NAMES[root.code] ?? 'Branch'}
                </span>
                <span className="ml-auto text-slate-600 text-xs">
                  {countAll(root)} {root.code === 'A-1' ? 'ancestors' : 'members'}
                </span>
              </div>

              <TreeRow
                node={root}
                depth={0}
                selectedId={selectedPerson?.id ?? null}
                onSelect={setSelectedPerson}
                matchedCodes={matchedCodes}
                ancestorCodes={ancestorCodes}
                isRoot
              />
            </div>
          ))}

          {hierarchy.length === 0 && (
            <p className="text-center text-slate-500 py-20 text-sm">
              No members in tree
            </p>
          )}
        </div>
      </div>

      {/* Sidebar */}
      {selectedPerson && (
        <div className="relative w-80 flex-shrink-0 border-l border-slate-700">
          <TreeSidebar
            person={selectedPerson}
            onClose={() => setSelectedPerson(null)}
          />
        </div>
      )}
    </div>
  )
}
