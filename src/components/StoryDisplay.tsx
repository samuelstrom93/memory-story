'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StoryDisplayProps {
  id: string
  title: string
  items: string[]
  generatedStory: string
  editedStory: string | null
}

export function StoryDisplay({
  id,
  title,
  items,
  generatedStory,
  editedStory
}: StoryDisplayProps) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(editedStory || generatedStory)
  const [isSaving, setIsSaving] = useState(false)

  const displayStory = editedStory || generatedStory

  const handleSave = async () => {
    setIsSaving(true)
    await fetch(`/api/stories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ editedStory: editText }),
    })
    setIsSaving(false)
    setIsEditing(false)
    router.refresh()
  }

  const handleDelete = async () => {
    if (!confirm('Delete this story?')) return
    await fetch(`/api/stories/${id}`, { method: 'DELETE' })
    router.push('/')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <p className="text-sm text-muted-foreground">
            Items: {items.join(', ')}
          </p>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <Textarea
                value={editText}
                onChange={e => setEditText(e.target.value)}
                rows={8}
              />
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save'}
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div
                className="prose prose-sm dark:prose-invert mb-4"
                dangerouslySetInnerHTML={{
                  __html: displayStory.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                }}
              />
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
                <Button variant="destructive" onClick={handleDelete}>
                  Delete
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
