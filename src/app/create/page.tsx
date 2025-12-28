import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { StoryForm } from '@/components/StoryForm'

export default function CreatePage() {
  return (
    <main className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/">
          <Button variant="ghost" size="sm">← Back</Button>
        </Link>
        <h1 className="text-2xl font-bold">Create Memory Story</h1>
      </div>

      <StoryForm />
    </main>
  )
}
