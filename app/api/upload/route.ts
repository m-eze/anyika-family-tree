import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session || (!session.user.approved && session.user.role !== 'admin')) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const personId = formData.get('personId') as string | null
  const caption = formData.get('caption') as string | null
  const type = (formData.get('type') as string) ?? 'individual'

  if (!file || !personId) {
    return Response.json({ error: 'file and personId are required' }, { status: 400 })
  }

  const isAdmin = session.user.role === 'admin'
  const isOwnProfile = session.user.personId === personId

  if (!isAdmin && !isOwnProfile) {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const ext = path.extname(file.name) || '.jpg'
  const filename = `${personId}-${Date.now()}${ext}`
  const uploadDir = path.join(process.cwd(), 'public', 'uploads')

  await mkdir(uploadDir, { recursive: true })
  await writeFile(path.join(uploadDir, filename), buffer)

  const url = `/uploads/${filename}`

  const isProfilePhoto = type === 'individual' && formData.get('setAsProfile') === 'true'

  const [photo] = await Promise.all([
    prisma.photo.create({
      data: {
        url,
        caption: caption ?? null,
        type,
        personId,
        uploadedBy: session.user.id,
      },
    }),
    isProfilePhoto
      ? prisma.person.update({ where: { id: personId }, data: { photoUrl: url } })
      : Promise.resolve(null),
  ])

  return Response.json({ url, photoId: photo.id }, { status: 201 })
}
