import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const users = await prisma.user.findMany({
    where: { approved: false, role: 'member' },
    include: { person: { select: { id: true, name: true, lineageCode: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return Response.json(users)
}

export async function POST(request: NextRequest) {
  const { email, password, name, personId } = await request.json()

  if (!email || !password) {
    return Response.json({ error: 'Email and password are required' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return Response.json({ error: 'Email already registered' }, { status: 409 })
  }

  if (personId) {
    const existingLink = await prisma.user.findFirst({ where: { personId } })
    if (existingLink) {
      return Response.json(
        { error: 'This family member already has a linked account' },
        { status: 409 }
      )
    }
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: name ?? null,
      personId: personId ?? null,
      approved: false,
      role: 'member',
    },
  })

  return Response.json(
    { id: user.id, email: user.email, name: user.name, approved: user.approved },
    { status: 201 }
  )
}
