import { prisma } from '@/lib/db'
import { computeLayout } from '@/lib/tree-layout'
import type { TreeNode, TreeEdge } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  const [persons, parentRels, spouseRels] = await Promise.all([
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

  const nodes: TreeNode[] = persons.map((p) => ({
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

  return Response.json({ nodes: laidOutNodes, edges: allEdges })
}
