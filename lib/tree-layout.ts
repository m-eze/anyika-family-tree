import dagre from 'dagre'
import { TreeNode, TreeEdge } from './types'

const NODE_WIDTH = 160
const NODE_HEIGHT = 100

export function computeLayout(
  nodes: TreeNode[],
  edges: TreeEdge[]
): TreeNode[] {
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 80 })
  g.setDefaultEdgeLabel(() => ({}))

  nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT })
  })

  edges.forEach((edge) => {
    // Only use parent-child edges for layout, not spouse edges
    if (edge.type !== 'spouse') {
      g.setEdge(edge.source, edge.target)
    }
  })

  dagre.layout(g)

  return nodes.map((node) => {
    const nodeWithPosition = g.node(node.id)
    return {
      ...node,
      position: {
        x: nodeWithPosition?.x ?? 0,
        y: nodeWithPosition?.y ?? 0,
      },
    }
  })
}
