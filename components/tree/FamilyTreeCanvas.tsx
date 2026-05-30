'use client'

import { useCallback, useEffect, useState } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type NodeTypes,
  type Node,
  type Edge,
} from 'reactflow'
import 'reactflow/dist/style.css'
import PersonNodeComponent from './PersonNode'
import TreeSidebar from './TreeSidebar'
import type { PersonNode, TreeNode, TreeEdge } from '@/lib/types'

const NODE_WIDTH = 160
const NODE_HEIGHT = 100

const nodeTypes: NodeTypes = {
  personNode: PersonNodeComponent,
}

interface Props {
  initialNodes: TreeNode[]
  initialEdges: TreeEdge[]
}

// Inner component so useReactFlow can read from the ReactFlowProvider above
function FlowCanvas({ initialNodes, initialEdges }: Props) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes as Node[])
  const [edges, , onEdgesChange] = useEdgesState(initialEdges as Edge[])
  const [selectedPerson, setSelectedPerson] = useState<PersonNode | null>(null)
  const [search, setSearch] = useState('')
  const { setCenter } = useReactFlow()

  useEffect(() => {
    if (!search.trim()) {
      setNodes((nds) => nds.map((n) => ({ ...n, style: undefined })))
      return
    }
    const q = search.toLowerCase()
    setNodes((nds) =>
      nds.map((n) => {
        const data = n.data as PersonNode
        const match =
          data.name.toLowerCase().includes(q) ||
          (data.lineageCode?.toLowerCase() ?? '').includes(q) ||
          (data.aliases?.toLowerCase() ?? '').includes(q)
        return { ...n, style: match ? { opacity: 1 } : { opacity: 0.2 } }
      })
    )
  }, [search, setNodes])

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedPerson(node.data as PersonNode)
      // Pan and zoom to the clicked node (dagre returns centre coords as position)
      setCenter(
        node.position.x + NODE_WIDTH / 2,
        node.position.y + NODE_HEIGHT / 2,
        { duration: 500, zoom: 1.5 }
      )
    },
    [setCenter]
  )

  const onPaneClick = useCallback(() => setSelectedPerson(null), [])

  return (
    <div className="absolute inset-0">
      {/* Search — top-left */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <input
          type="text"
          placeholder="Search by name or code…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-56 px-3 py-2 text-sm rounded-lg border border-gray-300 shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            Clear
          </button>
        )}
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.05}
        maxZoom={2}
        deleteKeyCode={null}
      >
        <Background color="#e5e7eb" gap={16} />
        <Controls />
        <MiniMap
          nodeColor={(node) =>
            (node.data as PersonNode)?.isDeceased ? '#9ca3af' : '#3b82f6'
          }
          maskColor="rgba(0,0,0,0.05)"
        />
      </ReactFlow>

      {/* Legend — bottom-right so it doesn't cover the Controls (bottom-left) */}
      <div className="absolute bottom-4 right-4 z-10 bg-white rounded-lg border border-gray-200 shadow p-3 text-xs space-y-1 pointer-events-none">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-400" />
          <span>Living</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gray-400" />
          <span>Deceased</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 border-t-2 border-gray-500" />
          <span>Parent–child</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 border-t-2 border-yellow-500 border-dashed" />
          <span>Spouse</span>
        </div>
      </div>

      <TreeSidebar
        person={selectedPerson}
        onClose={() => setSelectedPerson(null)}
      />
    </div>
  )
}

export default function FamilyTreeCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <FlowCanvas {...props} />
    </ReactFlowProvider>
  )
}
