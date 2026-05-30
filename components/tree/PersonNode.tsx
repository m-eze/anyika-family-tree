'use client'

import { memo } from 'react'
import { Handle, Position } from 'reactflow'
import type { PersonNode as PersonNodeData } from '@/lib/types'
import Image from 'next/image'

interface PersonNodeProps {
  data: PersonNodeData
  selected: boolean
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

function PersonNode({ data, selected }: PersonNodeProps) {
  const isDeceased = data.isDeceased

  return (
    <div
      className={`
        w-40 rounded-lg border-2 shadow-md cursor-pointer transition-all
        ${isDeceased
          ? 'bg-gray-100 border-gray-400 text-gray-600'
          : 'bg-white border-blue-400 text-gray-800'
        }
        ${selected ? 'ring-2 ring-offset-1 ring-yellow-400 shadow-lg' : ''}
      `}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-gray-400" />

      <div className="p-2 flex flex-col items-center gap-1">
        {/* Avatar */}
        <div
          className={`
            w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold overflow-hidden
            ${isDeceased ? 'bg-gray-300 text-gray-600' : 'bg-blue-100 text-blue-700'}
          `}
        >
          {data.photoUrl ? (
            <Image
              src={data.photoUrl}
              alt={data.name}
              width={48}
              height={48}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{getInitials(data.name)}</span>
          )}
        </div>

        {/* Name */}
        <div className="text-center">
          <p className="text-xs font-semibold leading-tight line-clamp-2">{data.name}</p>
          {data.lineageCode && (
            <p className={`text-xs mt-0.5 ${isDeceased ? 'text-gray-400' : 'text-blue-500'}`}>
              {data.lineageCode}
            </p>
          )}
        </div>

        {/* Deceased badge */}
        {isDeceased && (
          <span className="text-xs text-gray-500 italic">
            †{data.deathYear ? ` ${data.deathYear}` : ''}
          </span>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-gray-400" />
    </div>
  )
}

export default memo(PersonNode)
