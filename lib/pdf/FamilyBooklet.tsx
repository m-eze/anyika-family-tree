import React from 'react'
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
} from '@react-pdf/renderer'

// ── types ──────────────────────────────────────────────────────────────────

export interface BookletPerson {
  id: string
  lineageCode: string | null
  name: string
  aliases: string | null
  isDeceased: boolean
  gender: string | null
  birthYear: number | null
  deathYear: number | null
  occupation: string | null
  location: string | null
  hometown: string | null
}

export interface BookletStats {
  total: number
  living: number
  deceased: number
  female: number
  male: number
}

interface Props {
  persons: BookletPerson[]
  stats: BookletStats
  generatedAt: string
}

// ── colour palette ──────────────────────────────────────────────────────────

const C = {
  blue:      '#1e3a5f',
  blueMid:   '#1d4ed8',
  blueLight: '#dbeafe',
  gold:      '#f59e0b',
  goldLight: '#fef3c7',
  white:     '#ffffff',
  offWhite:  '#f8fafc',
  textDark:  '#1e293b',
  textMid:   '#475569',
  textLight: '#94a3b8',
  border:    '#e2e8f0',
  green:     '#15803d',
  gray:      '#6b7280',
}

// ── styles ──────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // pages
  coverPage: {
    backgroundColor: C.blue,
    padding: 0,
    flexDirection: 'column',
  },
  bodyPage: {
    backgroundColor: C.white,
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 40,
    fontSize: 9,
    color: C.textDark,
  },

  // cover — all normal flow, no absolute positioning, every dimension explicit
  coverTitle: {
    fontSize: 46,
    fontFamily: 'Helvetica-Bold',
    color: C.gold,
    textAlign: 'center',
  },
  coverSubtitle: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    color: C.white,
    textAlign: 'center',
    marginTop: 10,
  },
  coverTagline: {
    fontSize: 11,
    color: '#93c5fd',
    textAlign: 'center',
    marginTop: 14,
  },
  coverAncestors: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  ancestorName: {
    fontSize: 9,
    color: '#93c5fd',
  },
  ancestorArrow: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.3)',
    marginLeft: 5,
    marginRight: 5,
  },
  ancestorFinal: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: C.gold,
  },
  coverEdition: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 8,
    textAlign: 'center',
  },

  // page header / footer
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingBottom: 6,
    marginBottom: 14,
  },
  pageHeaderTitle: {
    fontSize: 8,
    color: C.textLight,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  pageFooter: {
    position: 'absolute',
    bottom: 20,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 6,
  },
  footerText: {
    fontSize: 7,
    color: C.textLight,
  },
  pageNumber: {
    fontSize: 8,
    color: C.textLight,
  },

  // intro page
  introHeading: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: C.blue,
    marginBottom: 16,
  },
  introPara: {
    fontSize: 9.5,
    color: C.textMid,
    lineHeight: 1.6,
    marginBottom: 10,
  },
  introSectionTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: C.blue,
    marginTop: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingBottom: 4,
  },
  branchCard: {
    flexDirection: 'row',
    marginBottom: 8,
    backgroundColor: C.offWhite,
    borderRadius: 4,
    padding: 8,
    borderLeftWidth: 3,
  },
  branchCardLabel: {
    width: 28,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    alignSelf: 'flex-start',
    marginTop: 1,
  },
  branchCardContent: {
    flex: 1,
  },
  branchCardTitle: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: C.textDark,
    marginBottom: 2,
  },
  branchCardDesc: {
    fontSize: 8.5,
    color: C.textMid,
    lineHeight: 1.5,
  },
  codeGuideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    backgroundColor: C.offWhite,
    borderRadius: 3,
    padding: 6,
  },
  codeGuideCode: {
    width: 80,
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: C.blueMid,
  },
  codeGuideDesc: {
    fontSize: 8.5,
    color: C.textMid,
  },

  // branch section header
  branchHeader: {
    backgroundColor: C.blue,
    borderRadius: 5,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  branchHeaderBadge: {
    backgroundColor: C.gold,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 12,
  },
  branchHeaderBadgeText: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: C.blue,
  },
  branchHeaderTitle: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: C.white,
  },
  branchHeaderSub: {
    fontSize: 8,
    color: '#93c5fd',
    marginTop: 2,
  },
  branchMemberCount: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  branchMemberCountNum: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: C.gold,
  },
  branchMemberCountLabel: {
    fontSize: 6,
    color: '#93c5fd',
    marginTop: 1,
  },

  // column layout
  twoColRow: {
    flexDirection: 'row',
    gap: 0,
  },
  col: {
    flex: 1,
  },
  colLeft: {
    flex: 1,
    paddingRight: 8,
  },
  colRight: {
    flex: 1,
    paddingLeft: 8,
    borderLeftWidth: 1,
    borderLeftColor: C.border,
  },

  // person rows
  personRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    minHeight: 22,
  },
  personRowAlt: {
    backgroundColor: '#f8fafc',
  },
  codeCell: {
    width: 68,
    fontSize: 7.5,
    color: C.blueMid,
    fontFamily: 'Helvetica-Bold',
    paddingTop: 1,
    flexShrink: 0,
  },
  nameCell: {
    flex: 1,
    paddingRight: 4,
  },
  namePrimary: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: C.textDark,
  },
  nameAlias: {
    fontSize: 7,
    color: C.textLight,
    fontStyle: 'italic',
  },
  yearCell: {
    width: 52,
    fontSize: 7.5,
    color: C.textMid,
    textAlign: 'right',
    paddingTop: 1,
    flexShrink: 0,
  },
  dagger: {
    fontSize: 9,
    color: C.gray,
    marginLeft: 3,
    paddingTop: 1,
  },

  // ancestors table
  ancestorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  ancestorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.gold,
    marginRight: 8,
    marginLeft: 2,
    flexShrink: 0,
  },
  ancestorNameText: {
    flex: 1,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: C.textDark,
  },
  ancestorDecText: {
    fontSize: 8,
    color: C.gray,
  },

  // unassigned section
  unassignedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  genderDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
    marginTop: 2,
    flexShrink: 0,
  },
})

// ── helpers ─────────────────────────────────────────────────────────────────

function parseLineageNums(code: string): number[] {
  const parts = code.split('-')
  if (parts.length < 2) return []
  return parts[1].split('.').map((n) => parseInt(n, 10) || 0)
}

function compareLineageCodes(a: BookletPerson, b: BookletPerson): number {
  const ca = a.lineageCode ?? ''
  const cb = b.lineageCode ?? ''
  if (!ca && !cb) return a.name.localeCompare(b.name)
  if (!ca) return -1
  if (!cb) return 1

  const branchA = ca.split('-')[0]
  const branchB = cb.split('-')[0]
  if (branchA !== branchB) return branchA.localeCompare(branchB)

  // same branch — compare numeric levels
  const numsA = parseLineageNums(ca)
  const numsB = parseLineageNums(cb)
  for (let i = 0; i < Math.max(numsA.length, numsB.length); i++) {
    const na = numsA[i] ?? 0
    const nb = numsB[i] ?? 0
    if (na !== nb) return na - nb
  }
  return 0
}

function formatYears(p: BookletPerson): string {
  if (p.birthYear && p.deathYear) return `${p.birthYear}–${p.deathYear}`
  if (p.birthYear) return `b. ${p.birthYear}`
  if (p.deathYear) return `d. ${p.deathYear}`
  return ''
}

// ── indented-tree helpers ────────────────────────────────────────────────────

interface HNode {
  person: BookletPerson
  code: string
  children: HNode[]
  spouses: BookletPerson[]
}

function isSpouseCode(code: string): boolean {
  return /-s\d+$/.test(code)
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

function buildBranchHierarchy(persons: BookletPerson[]): HNode[] {
  const withCode = persons.filter((p) => p.lineageCode)
  const regular = withCode.filter((p) => !isSpouseCode(p.lineageCode!))
  const spousePersons = withCode.filter((p) => isSpouseCode(p.lineageCode!))

  const spouseMap = new Map<string, BookletPerson[]>()
  for (const sp of spousePersons) {
    const partnerCode = sp.lineageCode!.replace(/-s\d+$/, '')
    if (!spouseMap.has(partnerCode)) spouseMap.set(partnerCode, [])
    spouseMap.get(partnerCode)!.push(sp)
  }

  const sorted = [...regular].sort((a, b) => {
    const ca = a.lineageCode!, cb = b.lineageCode!
    const depth = (c: string) => /^A-\d+$/.test(c) ? 0 : (c.match(/[.\-]/g) ?? []).length
    const da = depth(ca)
    const db = depth(cb)
    return da !== db ? da - db : compareLineageCodes(a, b)
  })

  const map = new Map<string, HNode>()
  const roots: HNode[] = []

  for (const p of sorted) {
    const code = p.lineageCode!
    const node: HNode = { person: p, code, children: [], spouses: spouseMap.get(code) ?? [] }
    map.set(code, node)
    const parentCode = getParentCode(code)
    if (parentCode && map.has(parentCode)) {
      map.get(parentCode)!.children.push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
}

const TREE_LINE = '#c8d8e8'   // connector line colour
const CHILD_INDENT = 18       // marginLeft of each children container

function TreeNodePDF({ node, depth }: { node: HNode; depth: number }) {
  const { person, code, children } = node
  const years = formatYears(person)
  const isRoot = depth === 0

  const dotColor = person.isDeceased
    ? '#94a3b8'
    : person.gender === 'female'
    ? '#ec4899'
    : C.blueMid

  return (
    <View>
      {/* ── person row ── */}
      <View
        wrap={false}
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          paddingTop: isRoot ? 5 : 3,
          paddingBottom: isRoot ? 4 : 2.5,
          paddingRight: 4,
          borderBottomWidth: 1,
          borderBottomColor: isRoot ? C.border : '#eef2f6',
          backgroundColor: isRoot ? '#eef4ff' : undefined,
          marginTop: isRoot ? 5 : 0,
        }}
      >
        {/* horizontal connector for non-root rows */}
        {!isRoot && (
          <View
            style={{
              width: CHILD_INDENT - 6,
              borderTopWidth: 1,
              borderTopColor: TREE_LINE,
              marginTop: 5.5,
              flexShrink: 0,
            }}
          />
        )}

        {/* status dot */}
        <View
          style={{
            width: 5,
            height: 5,
            borderRadius: 2.5,
            marginTop: isRoot ? 2.5 : 2,
            marginRight: 5,
            marginLeft: isRoot ? 0 : 2,
            flexShrink: 0,
            backgroundColor: dotColor,
          }}
        />

        {/* name + aliases + spouses */}
        <View style={{ flex: 1, paddingRight: 4 }}>
          <Text
            style={{
              fontSize: isRoot ? 9 : 8,
              fontFamily: 'Helvetica-Bold',
              color: isRoot ? C.blue : (person.isDeceased ? '#64748b' : C.textDark),
            }}
          >
            {person.name.toUpperCase()}
          </Text>
          {person.aliases ? (
            <Text style={{ fontSize: 6.5, color: C.textLight, fontStyle: 'italic' }}>
              also: {person.aliases}
            </Text>
          ) : null}
          {node.spouses.length > 0 ? (
            <Text style={{ fontSize: 6.5, color: '#94a3b8', marginTop: 1 }}>
              {'m. '}
              {node.spouses.map((s, i) =>
                (i > 0 ? '; ' : '') + s.name + (s.isDeceased ? ' +' : '')
              ).join('')}
            </Text>
          ) : null}
        </View>

        {/* lineage code */}
        <Text
          style={{
            width: 62,
            fontSize: 7,
            fontFamily: 'Helvetica-Bold',
            color: isRoot ? C.blue : C.blueMid,
            textAlign: 'right',
            paddingTop: 1,
            flexShrink: 0,
          }}
        >
          {code}
        </Text>

        {/* years + dagger */}
        <Text
          style={{
            width: 56,
            fontSize: 7,
            color: person.isDeceased ? '#64748b' : C.textMid,
            textAlign: 'right',
            paddingTop: 1,
            flexShrink: 0,
          }}
        >
          {years}
          {person.isDeceased ? ' †' : ''}
        </Text>
      </View>

      {/* ── children group with left-border connector line ── */}
      {children.length > 0 && (
        <View
          style={{
            marginLeft: CHILD_INDENT,
            borderLeftWidth: 1,
            borderLeftColor: TREE_LINE,
          }}
        >
          {children.map((child) => (
            <TreeNodePDF key={child.code} node={child} depth={depth + 1} />
          ))}
        </View>
      )}
    </View>
  )
}

// ── sub-components ──────────────────────────────────────────────────────────

function StatBox({ num, label, gap }: { num: number; label: string; gap?: boolean }) {
  return (
    <View
      style={{
        width: 111,
        marginRight: gap ? 8 : 0,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)',
        borderRadius: 6,
        paddingTop: 14,
        paddingBottom: 14,
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <Text style={{ fontSize: 30, fontFamily: 'Helvetica-Bold', color: C.gold }}>
        {num}
      </Text>
      <Text style={{ fontSize: 8, color: '#93c5fd', marginTop: 5, textAlign: 'center' }}>
        {label}
      </Text>
    </View>
  )
}

function PageChrome({ title, pageNum }: { title: string; pageNum: number }) {
  return (
    <>
      <View style={s.pageHeader} fixed>
        <Text style={s.pageHeaderTitle}>UMU-ANYIKA Family Tree</Text>
        <Text style={s.pageHeaderTitle}>{title}</Text>
      </View>
      <View style={s.pageFooter} fixed>
        <Text style={s.footerText}>Umu-Anyika · Urualla-Mbiagu, Imo State, Nigeria</Text>
        <Text
          style={s.pageNumber}
          render={({ pageNumber: pn }) => `${pn}`}
        />
      </View>
    </>
  )
}

function BranchSection({
  code,
  title,
  description,
  persons,
  color,
  pageNum,
}: {
  code: string
  title: string
  description: string
  persons: BookletPerson[]
  color: string
  pageNum: number
}) {
  const roots = buildBranchHierarchy(persons)

  return (
    <Page size="A4" style={s.bodyPage} wrap>
      <PageChrome title={`Branch ${code}`} pageNum={pageNum} />

      <View style={[s.branchHeader, { backgroundColor: color }]} wrap={false}>
        <View style={s.branchHeaderBadge}>
          <Text style={s.branchHeaderBadgeText}>{code}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.branchHeaderTitle}>{title}</Text>
          <Text style={s.branchHeaderSub}>{description}</Text>
        </View>
        <View style={s.branchMemberCount}>
          <Text style={s.branchMemberCountNum}>{persons.length}</Text>
          <Text style={s.branchMemberCountLabel}>members</Text>
        </View>
      </View>

      {/* Legend — fixed so it repeats on every continuation page */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          paddingVertical: 5,
          marginBottom: 4,
          borderBottomWidth: 1,
          borderBottomColor: C.border,
        }}
        fixed
      >
        {(
          [
            { bg: C.blueMid,  label: 'Living (male)'   },
            { bg: '#ec4899',  label: 'Living (female)' },
            { bg: '#94a3b8',  label: 'Deceased †'      },
          ] as { bg: string; label: string }[]
        ).map(({ bg, label }) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: bg }} />
            <Text style={{ fontSize: 6.5, color: C.textLight }}>{label}</Text>
          </View>
        ))}
        <View style={{ flex: 1 }} />
        <Text style={{ fontSize: 6.5, color: C.textLight }}>Indented by generation</Text>
      </View>

      {roots.map((root) => (
        <TreeNodePDF key={root.code} node={root} depth={0} />
      ))}
    </Page>
  )
}

// ── document ─────────────────────────────────────────────────────────────────

export function FamilyBooklet({ persons, stats, generatedAt }: Props) {
  const branchFA = persons.filter((p) => p.lineageCode?.startsWith('FA'))
  const branchFB = persons.filter((p) => p.lineageCode?.startsWith('FB'))
  const branchFC = persons.filter((p) => p.lineageCode?.startsWith('FC'))
  const unassigned = persons.filter((p) => !p.lineageCode)
  const ancestors = persons.filter((p) => p.lineageCode?.startsWith('A-'))

  return (
    <Document
      title="UMU-ANYIKA Family Tree"
      author="Anyika Family"
      subject="Complete family record"
    >
      {/* ═══ COVER ═══
           Layout: normal document flow, no absolute positioning.
           A4 = 595 × 842 pt.  paddingHorizontal 50 → content width 495 pt.
           Stat boxes: each exactly 111pt wide with 8pt right-gap (last box: no gap).
           4 × 111 + 3 × 8 = 444 + 24 = 468pt  (<495 ✓)
      ══════════════════════════════════════════════════════════════════ */}
      <Page size="A4" style={{ backgroundColor: C.blue, paddingHorizontal: 50 }}>

        {/* ── push content to vertical centre (top spacer) ── */}
        <View style={{ height: 210 }} />

        {/* ── title block ── */}
        <Text style={s.coverTitle}>UMU-ANYIKA</Text>
        <Text style={s.coverSubtitle}>FAMILY TREE</Text>
        <Text style={s.coverTagline}>A Complete Record of the Anyika Lineage</Text>

        {/* ── gold divider ── */}
        <View style={{ marginTop: 26, marginBottom: 26, alignItems: 'center' }}>
          <View style={{ width: 60, height: 2, backgroundColor: C.gold }} />
        </View>

        {/* ── stats row ──────────────────────────────────────────────────
             flexDirection row, no alignItems → children default to stretch.
             4 boxes × 111 pt + 3 gaps × 8 pt = 468 pt  (fits in 495 pt) ✓
        ──────────────────────────────────────────────────────────────── */}
        <View style={{ flexDirection: 'row' }}>
          <StatBox num={stats.total}    label={'Family\nMembers'} gap />
          <StatBox num={stats.living}   label="Living"            gap />
          <StatBox num={stats.deceased} label="In Memory"         gap />
          <StatBox num={3}              label="Branches"               />
        </View>

        {/* ── flex spacer pushes bottom bar to page foot ── */}
        <View style={{ flex: 1 }} />

        {/* ── bottom bar ── */}
        <View style={{
          marginHorizontal: -50,    // bleed back to page edge (undo page padding)
          backgroundColor: 'rgba(0,0,0,0.35)',
          paddingVertical: 18,
          paddingHorizontal: 50,
          alignItems: 'center',
        }}>
          <View style={s.coverAncestors}>
            {[...ancestors]
              .sort((a, b) => {
                const na = parseInt(a.lineageCode!.split('-')[1])
                const nb = parseInt(b.lineageCode!.split('-')[1])
                return na - nb
              })
              .map((p, i, arr) => (
                <React.Fragment key={p.id}>
                  {i === arr.length - 1 ? (
                    <Text style={s.ancestorFinal}>{p.name}</Text>
                  ) : (
                    <>
                      <Text style={s.ancestorName}>{p.name}</Text>
                      <Text style={s.ancestorArrow}>→</Text>
                    </>
                  )}
                </React.Fragment>
              ))}
          </View>
          <Text style={s.coverEdition}>
            Generated {generatedAt} · Digital Family Registry
          </Text>
        </View>
      </Page>

      {/* ═══ INTRODUCTION ═══ */}
      <Page size="A4" style={s.bodyPage} wrap>
        <PageChrome title="Introduction" pageNum={2} />

        <Text style={s.introHeading}>About This Record</Text>

        <Text style={s.introPara}>
          This document is the digital edition of the UMU-ANYIKA family registry, tracing the lineage of
          Anyika through six generations of descendants in Urualla-Mbiagu, Imo State, Nigeria.
          It was compiled from the "ANYIKA-together 2023 Edition" booklet authored by
          Rev. Fr. Innocent Chibueze Ezeonyeasi and digitised into the Anyika Family Tree web application.
        </Text>

        <Text style={s.introPara}>
          The family traces its origins through the ancestral line:
          Urualla-Mbiagu → Ezemeazu → Amaokwu → Umuezenneji → Umuezemenaha → ANYIKA.
          From Anyika came three sons — Madueke (also Ezeonyeasi), Chiegesiokwu, and Mbalisi —
          who founded the three branches documented in this record.
        </Text>

        <Text style={s.introSectionTitle}>The Three Branches</Text>

        <View style={[s.branchCard, { borderLeftColor: C.blue }]}>
          <Text style={[s.branchCardLabel, { color: C.blue }]}>FA</Text>
          <View style={s.branchCardContent}>
            <Text style={s.branchCardTitle}>Madueke / Ezeonyeasi</Text>
            <Text style={s.branchCardDesc}>
              The largest branch, tracing through Madueke (also known as Ezeonyeasi, Ezeofo, Otuihegadi).
              Contains the deepest genealogy spanning the most generations.
            </Text>
          </View>
        </View>

        <View style={[s.branchCard, { borderLeftColor: C.gold }]}>
          <Text style={[s.branchCardLabel, { color: C.gold }]}>FB</Text>
          <View style={s.branchCardContent}>
            <Text style={s.branchCardTitle}>Chiegesiokwu</Text>
            <Text style={s.branchCardDesc}>
              Traced through the four daughters of Chiegesiokwu.
              A branch preserved through female lineage.
            </Text>
          </View>
        </View>

        <View style={[s.branchCard, { borderLeftColor: C.green }]}>
          <Text style={[s.branchCardLabel, { color: C.green }]}>FC</Text>
          <View style={s.branchCardContent}>
            <Text style={s.branchCardTitle}>Mbalisi</Text>
            <Text style={s.branchCardDesc}>
              The Mbalisi line, through Christopher and Silas — continuing Anyika&apos;s legacy.
            </Text>
          </View>
        </View>

        <Text style={s.introSectionTitle}>How to Read Lineage Codes</Text>

        <View style={s.codeGuideRow}>
          <Text style={s.codeGuideCode}>A-1 … A-6</Text>
          <Text style={s.codeGuideDesc}>Root ancestors — the founding lineage: Urualla-Mbiagu → Ezemeazu → Amaokwu → Umuezenneji → Umuezemenaha → Anyika</Text>
        </View>
        <View style={s.codeGuideRow}>
          <Text style={s.codeGuideCode}>FA / FB / FC</Text>
          <Text style={s.codeGuideDesc}>Branch root — first-generation sons of Anyika (Madueke, Chiegesiokwu, Mbalisi)</Text>
        </View>
        <View style={s.codeGuideRow}>
          <Text style={s.codeGuideCode}>FA-1</Text>
          <Text style={s.codeGuideDesc}>First child of Madueke</Text>
        </View>
        <View style={s.codeGuideRow}>
          <Text style={s.codeGuideCode}>FA-1.2</Text>
          <Text style={s.codeGuideDesc}>Second child of FA-1</Text>
        </View>
        <View style={s.codeGuideRow}>
          <Text style={s.codeGuideCode}>FA-1.2.3</Text>
          <Text style={s.codeGuideDesc}>Third child of FA-1.2 (fourth generation from Anyika)</Text>
        </View>
        <View style={s.codeGuideRow}>
          <Text style={s.codeGuideCode}>FA-1.2-s1</Text>
          <Text style={s.codeGuideDesc}>First spouse of FA-1.2 (married in; shown as "m." under the member)</Text>
        </View>

        <Text style={s.introSectionTitle}>Symbols Used in This Record</Text>
        <Text style={s.introPara}>
          † Deceased member  ·  b. Birth year  ·  d. Death year  ·  also: Known aliases or alternative names
        </Text>
      </Page>

      {/* ═══ ANCESTRAL LINE ═══ */}
      {ancestors.length > 0 && (
        <Page size="A4" style={s.bodyPage} wrap>
          <PageChrome title="Ancestral Line" pageNum={3} />

          <View style={[s.branchHeader, { backgroundColor: '#374151' }]} wrap={false}>
            <View style={s.branchHeaderBadge}>
              <Text style={s.branchHeaderBadgeText}>ROOT</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.branchHeaderTitle}>The Ancestral Line</Text>
              <Text style={s.branchHeaderSub}>
                The founding lineage from which all branches descend
              </Text>
            </View>
          </View>

          {[...ancestors]
            .sort((a, b) => {
              const na = parseInt(a.lineageCode!.split('-')[1])
              const nb = parseInt(b.lineageCode!.split('-')[1])
              return na - nb
            })
            .map((p, i, arr) => (
              <View key={p.id} style={s.ancestorRow} wrap={false}>
                <Text style={{
                  width: 32,
                  fontSize: 7.5,
                  fontFamily: 'Helvetica-Bold',
                  color: C.gold,
                  flexShrink: 0,
                }}>
                  {p.lineageCode}
                </Text>
                <View style={s.ancestorDot} />
                <Text style={s.ancestorNameText}>{p.name}</Text>
                {p.isDeceased && <Text style={s.ancestorDecText}>†</Text>}
                {i < arr.length - 1 && (
                  <Text style={{ fontSize: 10, color: C.textLight, marginLeft: 8 }}>↓</Text>
                )}
              </View>
            ))}
        </Page>
      )}

      {/* ═══ BRANCH FA ═══ */}
      {branchFA.length > 0 && (
        <BranchSection
          code="FA"
          title="Madueke / Ezeonyeasi"
          description="Also known as Ezeofo and Otuihegadi — the largest branch of the Anyika family"
          persons={branchFA}
          color={C.blue}
          pageNum={4}
        />
      )}

      {/* ═══ BRANCH FB ═══ */}
      {branchFB.length > 0 && (
        <BranchSection
          code="FB"
          title="Chiegesiokwu"
          description="A branch preserved through the four daughters of Chiegesiokwu"
          persons={branchFB}
          color="#92400e"
          pageNum={5}
        />
      )}

      {/* ═══ BRANCH FC ═══ */}
      {branchFC.length > 0 && (
        <BranchSection
          code="FC"
          title="Mbalisi"
          description="Through Christopher and Silas — continuing Anyika's legacy"
          persons={branchFC}
          color={C.green}
          pageNum={6}
        />
      )}

      {/* ═══ UNASSIGNED / SPOUSES ═══ */}
      {unassigned.length > 0 && (
        <Page size="A4" style={s.bodyPage} wrap>
          <PageChrome title="Additional Members" pageNum={7} />

          <View
            style={[s.branchHeader, { backgroundColor: '#4b5563' }]}
            wrap={false}
          >
            <View style={s.branchMemberCount}>
              <Text style={s.branchMemberCountNum}>{unassigned.length}</Text>
              <Text style={s.branchMemberCountLabel}>members</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.branchHeaderTitle}>Additional Family Members</Text>
              <Text style={s.branchHeaderSub}>
                Members without assigned lineage codes
              </Text>
            </View>
          </View>

          {[...unassigned]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((p, i) => (
              <View
                key={p.id}
                style={[
                  s.unassignedRow,
                  i % 2 === 1 ? { backgroundColor: '#f8fafc' } : {},
                ]}
                wrap={false}
              >
                <View
                  style={[
                    s.genderDot,
                    {
                      backgroundColor:
                        p.gender === 'female' ? '#ec4899' : '#3b82f6',
                    },
                  ]}
                />
                <Text style={{ flex: 1, fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: C.textDark }}>
                  {p.name.toUpperCase()}
                </Text>
                {p.aliases ? (
                  <Text style={{ fontSize: 7.5, color: C.textLight, fontStyle: 'italic', marginRight: 8 }}>
                    {p.aliases}
                  </Text>
                ) : null}
                <Text style={{ width: 52, fontSize: 7.5, color: C.textMid, textAlign: 'right' }}>
                  {formatYears(p)}
                </Text>
                {p.isDeceased ? (
                  <Text style={s.dagger}>†</Text>
                ) : (
                  <Text style={{ width: 10 }}> </Text>
                )}
              </View>
            ))}
        </Page>
      )}
    </Document>
  )
}
