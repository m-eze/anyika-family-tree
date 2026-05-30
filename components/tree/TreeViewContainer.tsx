'use client'

import { useState } from 'react'
import type { PersonNode, TreeNode, TreeEdge } from '@/lib/types'
import FamilyTreeCanvas from './FamilyTreeCanvas'
import IndentedTreeView from './IndentedTreeView'

type ViewMode = 'directory' | 'graph'

interface Props {
  persons: PersonNode[]
  initialNodes: TreeNode[]
  initialEdges: TreeEdge[]
}

export default function TreeViewContainer({ persons, initialNodes, initialEdges }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('directory')

  return (
    <div className="absolute inset-0">
      {viewMode === 'directory' ? (
        <IndentedTreeView persons={persons} />
      ) : (
        <FamilyTreeCanvas initialNodes={initialNodes} initialEdges={initialEdges} />
      )}

      {/* Toggle — floats top-right, above both views */}
      <div className="absolute top-3 right-3 z-30 flex rounded-md overflow-hidden border border-slate-600 shadow-lg text-xs font-medium">
        <button
          onClick={() => setViewMode('directory')}
          className={[
            'px-3 py-1.5 transition-colors',
            viewMode === 'directory'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white',
          ].join(' ')}
        >
          Directory
        </button>
        <button
          onClick={() => setViewMode('graph')}
          className={[
            'px-3 py-1.5 transition-colors',
            viewMode === 'graph'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white',
          ].join(' ')}
        >
          Graph
        </button>
      </div>
    </div>
  )
}
