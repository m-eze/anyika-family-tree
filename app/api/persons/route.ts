import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const search = searchParams.get('search') ?? ''

  const persons = await prisma.person.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search } },
            { lineageCode: { contains: search } },
          ],
        }
      : undefined,
    orderBy: { lineageCode: 'asc' },
    select: {
      id: true,
      lineageCode: true,
      name: true,
      aliases: true,
      isDeceased: true,
      gender: true,
      birthYear: true,
      deathYear: true,
      occupation: true,
      location: true,
      photoUrl: true,
    },
  })

  return Response.json(persons)
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const {
    name, lineageCode, aliases, isDeceased, gender, birthYear, deathYear,
    bio, occupation, location, hometown, email, phone, photoUrl,
  } = body

  if (!name) {
    return Response.json({ error: 'Name is required' }, { status: 400 })
  }

  const person = await prisma.person.create({
    data: {
      name, lineageCode, aliases,
      isDeceased: isDeceased ?? false,
      gender, birthYear, deathYear, bio,
      occupation, location, hometown, email, phone, photoUrl,
    },
  })

  return Response.json(person, { status: 201 })
}
