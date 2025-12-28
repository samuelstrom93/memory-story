import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const story = await prisma.story.findUnique({ where: { id } })

  if (!story) {
    return new Response('Story not found', { status: 404 })
  }

  return NextResponse.json({
    ...story,
    items: JSON.parse(story.items),
  })
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { editedStory } = await req.json()

  const story = await prisma.story.update({
    where: { id },
    data: { editedStory },
  })

  return NextResponse.json({
    ...story,
    items: JSON.parse(story.items),
  })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await prisma.story.delete({ where: { id } })
  return new Response(null, { status: 204 })
}
