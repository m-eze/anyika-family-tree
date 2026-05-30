import { renderToBuffer, type DocumentProps } from '@react-pdf/renderer'
import React from 'react'
import { prisma } from '@/lib/db'
import { FamilyBooklet } from '@/lib/pdf/FamilyBooklet'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET() {
  const persons = await prisma.person.findMany({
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
      hometown: true,
    },
  })

  const total = persons.length
  const living = persons.filter((p) => !p.isDeceased).length
  const deceased = persons.filter((p) => p.isDeceased).length
  const female = persons.filter((p) => p.gender === 'female').length
  const male = persons.filter((p) => p.gender === 'male').length

  const generatedAt = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const buffer = await renderToBuffer(
    React.createElement(FamilyBooklet, {
      persons,
      stats: { total, living, deceased, female, male },
      generatedAt,
    }) as React.ReactElement<DocumentProps>
  )

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="anyika-family-tree-${new Date().getFullYear()}.pdf"`,
      'Cache-Control': 'no-store',
    },
  })
}
