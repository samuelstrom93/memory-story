import Link from 'next/link'
import { prisma } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { StoryCard } from '@/components/StoryCard'

export default async function Home() {
  const stories = await prisma.story.findMany({
    orderBy: { createdAt: 'desc' },
  })

  const parsedStories = stories.map(story => ({
    ...story,
    items: JSON.parse(story.items) as string[],
  }))

  return (
    <main className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Memory Stories</h1>
        <Link href="/create">
          <Button>+ New Story</Button>
        </Link>
      </div>

      {parsedStories.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">
          No stories yet. Create your first memory story!
        </p>
      ) : (
        <div className="space-y-4">
          {parsedStories.map(story => (
            <StoryCard
              key={story.id}
              id={story.id}
              title={story.title}
              items={story.items}
              createdAt={story.createdAt.toISOString()}
            />
          ))}
        </div>
      )}
    </main>
  )
}
