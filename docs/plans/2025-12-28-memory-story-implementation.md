# Memory Story App Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a web app where users input lists and get AI-generated memorable stories to aid memorization.

**Architecture:** Next.js App Router with server components, API routes for CRUD and AI streaming, SQLite database via Prisma, Claude AI via Vercel AI SDK.

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS, shadcn/ui, Prisma, SQLite, Vercel AI SDK, Anthropic Claude

---

## Task 1: Project Setup

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.js`, etc. (via CLI)

**Step 1: Initialize Next.js project**

Run:
```bash
cd /Users/samue/RiderProjects/memory-story
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

When prompted:
- Would you like to use Turbopack? → No

Expected: Project scaffolded with Next.js, TypeScript, Tailwind

**Step 2: Verify setup**

Run:
```bash
npm run dev
```

Expected: Dev server starts at http://localhost:3000

**Step 3: Stop dev server and commit**

```bash
git init
git add .
git commit -m "chore: initialize Next.js project with TypeScript and Tailwind"
```

---

## Task 2: Install Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install Prisma and database dependencies**

Run:
```bash
npm install prisma @prisma/client --save-dev
npm install @prisma/client
```

**Step 2: Install Vercel AI SDK and Anthropic provider**

Run:
```bash
npm install ai @ai-sdk/anthropic
```

**Step 3: Install shadcn/ui**

Run:
```bash
npx shadcn@latest init
```

When prompted:
- Which style? → Default
- Which color? → Slate
- Use CSS variables? → Yes

**Step 4: Add shadcn components we'll need**

Run:
```bash
npx shadcn@latest add button card input textarea
```

**Step 5: Commit**

```bash
git add .
git commit -m "chore: add Prisma, Vercel AI SDK, and shadcn/ui"
```

---

## Task 3: Database Schema

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/db.ts`

**Step 1: Initialize Prisma with SQLite**

Run:
```bash
npx prisma init --datasource-provider sqlite
```

**Step 2: Define the Story model**

Replace `prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Story {
  id             String   @id @default(cuid())
  title          String
  items          String   // JSON array stored as string (SQLite limitation)
  generatedStory String
  editedStory    String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
```

**Step 3: Create the database and generate client**

Run:
```bash
npx prisma db push
```

Expected: SQLite database created at `prisma/dev.db`

**Step 4: Create Prisma client singleton**

Create `src/lib/db.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add Prisma schema with Story model"
```

---

## Task 4: AI Prompt Configuration

**Files:**
- Create: `src/lib/prompts.ts`

**Step 1: Create the prompt file**

Create `src/lib/prompts.ts`:

```typescript
export const STORY_SYSTEM_PROMPT = `You are a memory coach who creates vivid, memorable stories using mnemonic techniques.

When given a list of items to memorize:
1. Create a short, engaging story that links ALL items in the exact order given
2. Use vivid imagery, action, and absurdity (these stick in memory)
3. Make each item unmistakably recognizable in the story
4. Keep it concise - aim for 2-3 sentences per 5 items
5. Bold the key words that represent each item using **markdown**

Example input: Norway, Sweden, Denmark, Germany, Italy
Example output: A **Norwegian** viking sailed south and challenged a **Swedish** chef to a meatball contest. The winner received a **Danish** crown, drove away in a **German** sports car, and celebrated with **Italian** gelato on the beach.

Now create a memorable story for the following list:`

export function buildUserPrompt(items: string[]): string {
  return items.join(', ')
}
```

**Step 2: Commit**

```bash
git add .
git commit -m "feat: add AI prompt configuration"
```

---

## Task 5: Generate API Route

**Files:**
- Create: `src/app/api/generate/route.ts`

**Step 1: Create the streaming API route**

Create `src/app/api/generate/route.ts`:

```typescript
import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'
import { STORY_SYSTEM_PROMPT, buildUserPrompt } from '@/lib/prompts'

export async function POST(req: Request) {
  const { items } = await req.json()

  if (!items || !Array.isArray(items) || items.length === 0) {
    return new Response('Items array is required', { status: 400 })
  }

  const result = streamText({
    model: anthropic('claude-sonnet-4-20250514'),
    system: STORY_SYSTEM_PROMPT,
    prompt: buildUserPrompt(items),
  })

  return result.toDataStreamResponse()
}
```

**Step 2: Add ANTHROPIC_API_KEY to .env**

Add to `.env`:

```
ANTHROPIC_API_KEY=your_api_key_here
```

**Step 3: Add .env to .gitignore (should already be there, verify)**

Check `.gitignore` contains:
```
.env*.local
.env
```

**Step 4: Commit**

```bash
git add src/app/api/generate/route.ts
git commit -m "feat: add AI story generation API route with streaming"
```

---

## Task 6: Stories CRUD API Routes

**Files:**
- Create: `src/app/api/stories/route.ts`
- Create: `src/app/api/stories/[id]/route.ts`

**Step 1: Create list and create endpoints**

Create `src/app/api/stories/route.ts`:

```typescript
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
```

**Step 2: Create single story endpoints**

Create `src/app/api/stories/[id]/route.ts`:

```typescript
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
```

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add stories CRUD API routes"
```

---

## Task 7: Home Page - Story List

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/StoryCard.tsx`

**Step 1: Create StoryCard component**

Create `src/components/StoryCard.tsx`:

```typescript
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
```

**Step 2: Update home page**

Replace `src/app/page.tsx`:

```typescript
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
```

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add home page with story list"
```

---

## Task 8: Create Story Page

**Files:**
- Create: `src/app/create/page.tsx`
- Create: `src/components/StoryForm.tsx`

**Step 1: Create StoryForm component**

Create `src/components/StoryForm.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCompletion } from 'ai/react'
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
```

**Step 2: Create the page**

Create `src/app/create/page.tsx`:

```typescript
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
```

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add create story page with AI generation"
```

---

## Task 9: View/Edit Story Page

**Files:**
- Create: `src/app/story/[id]/page.tsx`
- Create: `src/components/StoryDisplay.tsx`

**Step 1: Create StoryDisplay component**

Create `src/components/StoryDisplay.tsx`:

```typescript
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
```

**Step 2: Create the page**

Create `src/app/story/[id]/page.tsx`:

```typescript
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
```

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add view/edit story page"
```

---

## Task 10: Final Polish

**Files:**
- Modify: `src/app/layout.tsx`

**Step 1: Update layout with proper metadata**

Update `src/app/layout.tsx`:

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Memory Story',
  description: 'Create memorable stories to help you memorize lists',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

**Step 2: Test the full flow**

Run:
```bash
npm run dev
```

Test:
1. Open http://localhost:3000
2. Click "+ New Story"
3. Enter title and items
4. Click "Generate Story"
5. Save the story
6. View, edit, delete

**Step 3: Final commit**

```bash
git add .
git commit -m "feat: complete Memory Story MVP"
```

---

## Summary

After completing all tasks, you'll have:
- Home page listing all stories
- Create page with AI story generation
- View/edit page for each story
- SQLite database storing everything
- Streaming AI responses via Claude

**To run:** `npm run dev`

**Required env var:** `ANTHROPIC_API_KEY` in `.env`
