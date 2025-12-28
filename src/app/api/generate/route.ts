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

  return result.toTextStreamResponse()
}
