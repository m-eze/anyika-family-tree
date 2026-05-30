import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (id === session.user.id) {
    return Response.json({ error: 'Cannot change your own role' }, { status: 400 })
  }

  const body = await request.json()
  const { role } = body

  if (role !== 'admin' && role !== 'member') {
    return Response.json({ error: 'Invalid role' }, { status: 400 })
  }

  const user = await prisma.user.update({
    where: { id },
    data: { role },
  })

  return Response.json({ id: user.id, email: user.email, role: user.role })
}
