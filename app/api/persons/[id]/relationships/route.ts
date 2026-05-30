import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { type, targetId } = await request.json()

  if (type === 'parent') {
    await prisma.personRelationship.deleteMany({
      where: { parentId: targetId, childId: id },
    })
    return Response.json({ success: true })
  }

  if (type === 'child') {
    await prisma.personRelationship.deleteMany({
      where: { parentId: id, childId: targetId },
    })
    return Response.json({ success: true })
  }

  if (type === 'spouse') {
    await prisma.spouseRelationship.deleteMany({
      where: {
        OR: [
          { person1Id: id, person2Id: targetId },
          { person1Id: targetId, person2Id: id },
        ],
      },
    })
    return Response.json({ success: true })
  }

  return Response.json({ error: 'Invalid type' }, { status: 400 })
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { type, targetId } = await request.json()

  if (!type || !targetId) {
    return Response.json({ error: 'type and targetId required' }, { status: 400 })
  }

  if (type === 'parent') {
    const rel = await prisma.personRelationship.create({
      data: { parentId: targetId, childId: id },
    })
    return Response.json(rel, { status: 201 })
  }

  if (type === 'child') {
    const rel = await prisma.personRelationship.create({
      data: { parentId: id, childId: targetId },
    })
    return Response.json(rel, { status: 201 })
  }

  if (type === 'spouse') {
    const rel = await prisma.spouseRelationship.create({
      data: { person1Id: id, person2Id: targetId },
    })
    return Response.json(rel, { status: 201 })
  }

  return Response.json({ error: 'Invalid type' }, { status: 400 })
}
