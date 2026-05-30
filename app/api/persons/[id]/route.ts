import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      photos: { orderBy: { createdAt: 'desc' } },
      childRelationships: {
        include: {
          child: { select: { id: true, name: true, isDeceased: true, photoUrl: true } },
        },
      },
      parentRelationships: {
        include: {
          parent: { select: { id: true, name: true, isDeceased: true, photoUrl: true } },
        },
      },
      spouseRel1: {
        include: {
          person2: { select: { id: true, name: true, isDeceased: true, photoUrl: true } },
        },
      },
      spouseRel2: {
        include: {
          person1: { select: { id: true, name: true, isDeceased: true, photoUrl: true } },
        },
      },
    },
  })

  if (!person) {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  return Response.json(person)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const isAdmin = session.user.role === 'admin'
  const isOwnProfile = session.user.approved && session.user.personId === id

  if (!isAdmin && !isOwnProfile) {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()

  // Non-admins can only edit their own limited fields
  const allowedFields = isAdmin
    ? [
        'name', 'lineageCode', 'aliases', 'isDeceased', 'gender',
        'birthYear', 'deathYear', 'bio', 'occupation', 'location',
        'hometown', 'email', 'phone', 'photoUrl',
      ]
    : ['bio', 'occupation', 'location', 'email', 'phone', 'photoUrl']

  const data: Record<string, unknown> = {}
  for (const field of allowedFields) {
    if (field in body) data[field] = body[field]
  }

  const person = await prisma.person.update({ where: { id }, data })
  return Response.json(person)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  await prisma.person.delete({ where: { id } })
  return Response.json({ success: true })
}
