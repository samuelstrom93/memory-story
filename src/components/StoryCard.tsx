import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface StoryCardProps {
  id: string
  title: string
  items: string[]
  createdAt: string
}

export function StoryCard({ id, title, items, createdAt }: StoryCardProps) {
  return (
    <Link href={`/story/${id}`}>
      <Card className="hover:bg-accent transition-colors cursor-pointer">
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>
            {items.slice(0, 5).join(', ')}
            {items.length > 5 && ` +${items.length - 5} more`}
          </CardDescription>
          <CardDescription className="text-xs">
            {new Date(createdAt).toLocaleDateString()}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  )
}
