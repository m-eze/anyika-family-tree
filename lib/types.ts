export interface PersonNode {
  id: string
  lineageCode: string | null
  name: string
  aliases: string | null
  isDeceased: boolean
  gender: string | null
  birthYear: number | null
  deathYear: number | null
  bio: string | null
  occupation: string | null
  location: string | null
  hometown: string | null
  email: string | null
  phone: string | null
  photoUrl: string | null
}

export interface TreeNode {
  id: string
  type: string
  position: { x: number; y: number }
  data: PersonNode
}

export interface TreeEdge {
  id: string
  source: string
  target: string
  type: string
  animated?: boolean
  style?: Record<string, unknown>
}

export interface TreeData {
  nodes: TreeNode[]
  edges: TreeEdge[]
}

export interface SessionUser {
  id: string
  email: string
  name?: string | null
  role: string
  approved: boolean
  personId?: string | null
}

declare module 'next-auth' {
  interface Session {
    user: SessionUser
  }
}
