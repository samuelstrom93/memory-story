import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { StoryDisplay } from '@/components/StoryDisplay'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function StoryPage({ params }: PageProps) {
  const { id } = await params
  const story = await prisma.story.findUnique({ where: { id } })

  if (!story) {
    notFound()
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/">
          <Button variant="ghost" size="sm">← Back</Button>
        </Link>
        <h1 className="text-2xl font-bold">View Story</h1>
      </div>

      <StoryDisplay
        id={story.id}
        title={story.title}
        items={JSON.parse(story.items)}
        generatedStory={story.generatedStory}
        editedStory={story.editedStory}
      />
    </main>
  )
}
