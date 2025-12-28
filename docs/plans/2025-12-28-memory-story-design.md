# Memory Story App - Design Document

## Overview

A web app that helps users memorize lists by generating memorable stories using AI. Input a list of items, get a vivid narrative linking them together.

## Core Concept

**Problem:** Memorizing ordered lists (countries, anatomy, vocabulary) is hard with raw repetition.

**Solution:** Use story-based mnemonics - AI generates absurd, vivid narratives that make lists memorable.

**Example:**
- Input: `Norway, Sweden, Denmark, Germany, Italy`
- Output: "A **Norwegian** viking sailed south and challenged a **Swedish** chef to a meatball contest. The winner received a **Danish** crown, drove away in a **German** sports car, and celebrated with **Italian** gelato on the beach."

## User Flow

```
HOME                          CREATE                        VIEW/EDIT
┌──────────────┐             ┌──────────────┐              ┌──────────────┐
│ + New Story  │ ──────────► │ Title: ___   │              │ Story Title  │
│              │             │ Items:       │              │              │
│ Your Stories │             │ - item 1     │  Generate    │ [The story   │
│ ├─ Story 1   │             │ - item 2     │ ──────────►  │  displayed   │
│ ├─ Story 2   │ ◄────────── │ - item 3     │              │  here]       │
│ └─ Story 3   │    Save     │              │              │              │
└──────────────┘             └──────────────┘              │ [Edit]       │
                                                           └──────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | SQLite (Prisma ORM) |
| AI | Claude via Vercel AI SDK |
| Deployment | Vercel (planned) |

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│                     Next.js App Router                      │
│  ┌────────────┐  ┌────────────┐  ┌────────────────────┐    │
│  │ Home Page  │  │ Create     │  │ View/Edit Story    │    │
│  │ /          │  │ /create    │  │ /story/[id]        │    │
│  └────────────┘  └────────────┘  └────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      API ROUTES                             │
│  ┌──────────────────┐  ┌──────────────────────────────┐    │
│  │ /api/stories     │  │ /api/generate                │    │
│  │ CRUD operations  │  │ Claude API (streaming)       │    │
│  └──────────────────┘  └──────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA STORAGE                           │
│                    SQLite + Prisma                          │
└─────────────────────────────────────────────────────────────┘
```

## Data Model

```prisma
model Story {
  id             String   @id @default(cuid())
  title          String
  items          String[] // The list to memorize
  generatedStory String   // AI-generated story
  editedStory    String?  // User's edited version (if modified)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home - list of stories
│   ├── create/page.tsx       # Create new story
│   ├── story/[id]/page.tsx   # View/edit story
│   └── api/
│       ├── stories/route.ts  # CRUD endpoints
│       └── generate/route.ts # Claude streaming
├── components/
│   ├── StoryCard.tsx         # Story preview on home
│   ├── StoryForm.tsx         # Title + items input
│   ├── StoryDisplay.tsx      # Rendered story with edit
│   └── ItemsInput.tsx        # Textarea for list input
└── lib/
    ├── db.ts                 # Prisma client
    └── prompts.ts            # AI prompt templates
```

## AI Prompt Strategy

```typescript
const systemPrompt = `You are a memory coach who creates vivid, memorable stories
using mnemonic techniques.

When given a list of items to memorize:
1. Create a short, engaging story that links ALL items in order
2. Use vivid imagery, action, and absurdity (these stick in memory)
3. Make each item unmistakably recognizable in the story
4. Keep it concise - aim for 2-3 sentences per 5 items
5. Bold the key words that represent each item`;
```

## MVP Scope

**In scope:**
- Create story with title + list of items
- AI generates memorable story (streaming)
- Edit generated story
- Save, view, delete stories
- Simple list view on home page

**Out of scope (future):**
- User authentication
- Categories/tags/folders
- Spaced repetition scheduling
- Mobile app
- Sharing/exporting stories

## Next Steps

1. Initialize Next.js project with TypeScript
2. Set up Tailwind CSS + shadcn/ui
3. Configure Prisma with SQLite
4. Build the core pages and components
5. Integrate Claude via Vercel AI SDK
6. Test and iterate
