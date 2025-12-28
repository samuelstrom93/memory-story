import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  const stories = await prisma.story.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(stories.map(story => ({
    ...story,
    items: JSON.parse(story.items),
  })))
}

export async function POST(req: Request) {
  const { title, items, generatedStory } = await req.json()

  if (!title || !items || !generatedStory) {
    return new Response('Missing required fields', { status: 400 })
  }

  const story = await prisma.story.create({
    data: {
      title,
      items: JSON.stringify(items),
      generatedStory,
    },
  })

  return NextResponse.json({
    ...story,
    items: JSON.parse(story.items),
  })
}
