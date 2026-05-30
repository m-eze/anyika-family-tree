import { prisma } from '@/lib/db'
import { computeLayout } from '@/lib/tree-layout'
import TreeViewContainer from '@/components/tree/TreeViewContainer'
import type { PersonNode, TreeNode, TreeEdge } from '@/lib/types'

export const dynamic = 'force-dynamic'

async function getTreeData() {
  const [rawPersons, parentRels, spouseRels] = await Promise.all([
    prisma.person.findMany({
      select: {
        id: true,
        lineageCode: true,
        name: true,
        aliases: true,
        isDeceased: true,
        gender: true,
        birthYear: true,
        deathYear: true,
        bio: true,
        occupation: true,
        location: true,
        hometown: true,
        email: true,
        phone: true,
        photoUrl: true,
      },
      orderBy: { lineageCode: 'asc' },
    }),
    prisma.personRelationship.findMany(),
    prisma.spouseRelationship.findMany(),
  ])

  const nodes: TreeNode[] = rawPersons.map((p) => ({
    id: p.id,
    type: 'personNode',
    position: { x: 0, y: 0 },
    data: p,
  }))

  const parentEdges: TreeEdge[] = parentRels.map((r) => ({
    id: `parent-${r.id}`,
    source: r.parentId,
    target: r.childId,
    type: 'smoothstep',
    style: { stroke: '#64748b', strokeWidth: 2 },
  }))

  const spouseEdges: TreeEdge[] = spouseRels.map((r) => ({
    id: `spouse-${r.id}`,
    source: r.person1Id,
    target: r.person2Id,
    type: 'spouse',
    animated: false,
    style: { stroke: '#f59e0b', strokeWidth: 2, strokeDasharray: '5,5' },
  }))

  const allEdges = [...parentEdges, ...spouseEdges]
  const laidOutNodes = computeLayout(nodes, allEdges)
  const persons: PersonNode[] = laidOutNodes.map((n) => n.data as PersonNode)

  return { nodes: laidOutNodes, edges: allEdges, persons }
}

export default async function TreePage() {
  const { nodes, edges, persons } = await getTreeData()

  return (
    // 64px = navbar h-16; explicit height so ReactFlow's h-full resolves correctly
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
      <div className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-lg font-bold">UMU-ANYIKA Family Tree</h1>
          <p className="text-blue-200 text-xs">{nodes.length} members &mdash; click a name to view details</p>
        </div>
      </div>
      <div className="flex-1 relative min-h-0">
        <TreeViewContainer persons={persons} initialNodes={nodes} initialEdges={edges} />
      </div>
    </div>
  )
}
