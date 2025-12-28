'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCompletion } from '@ai-sdk/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function StoryForm() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [itemsText, setItemsText] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const { completion, complete, isLoading } = useCompletion({
    api: '/api/generate',
  })

  const items = itemsText
    .split(/[\n,]/)
    .map(item => item.trim())
    .filter(Boolean)

  const handleGenerate = async () => {
    if (items.length < 2) return
    await complete('', { body: { items } })
  }

  const handleSave = async () => {
    if (!title || !completion) return
    setIsSaving(true)

    const res = await fetch('/api/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        items,
        generatedStory: completion,
      }),
    })

    if (res.ok) {
      const story = await res.json()
      router.push(`/story/${story.id}`)
    }

    setIsSaving(false)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Title</label>
          <Input
            placeholder="e.g., European Countries North to South"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Items to memorize (one per line or comma-separated)
          </label>
          <Textarea
            placeholder="Norway&#10;Sweden&#10;Denmark&#10;Germany&#10;Italy"
            rows={8}
            value={itemsText}
            onChange={e => setItemsText(e.target.value)}
          />
          {items.length > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {items.length} items
            </p>
          )}
        </div>

        <Button
          onClick={handleGenerate}
          disabled={items.length < 2 || isLoading}
          className="w-full"
        >
          {isLoading ? 'Generating...' : 'Generate Story'}
        </Button>
      </div>

      {completion && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Generated Story</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm dark:prose-invert"
              dangerouslySetInnerHTML={{
                __html: completion.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              }}
            />
            <div className="flex gap-2 mt-4">
              <Button onClick={handleSave} disabled={!title || isSaving}>
                {isSaving ? 'Saving...' : 'Save Story'}
              </Button>
              <Button variant="outline" onClick={handleGenerate} disabled={isLoading}>
                Regenerate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
