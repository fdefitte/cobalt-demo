/**
 * Acme Corp AI Customer Support Chatbot
 *
 * Handles three real-world scenarios:
 *   1. FAQ  — answers product/policy questions
 *   2. Refund — processes refund requests
 *   3. Escalation — hands off to a human agent
 */

import 'dotenv/config'
import OpenAI from 'openai'

const SYSTEM_PROMPT = `You are Maya, a friendly AI customer support agent for Acme Corp.

Acme Corp sells productivity software (AcmeSuite). Key facts:
- Plans: Starter ($9/mo), Pro ($29/mo), Enterprise (custom)
- Free trial: 14 days, no credit card required
- Refund policy: full refund within 30 days, no questions asked
- Cancellation: cancel anytime, keeps access until end of billing period
- Support hours: AI 24/7, human agents Mon–Fri 9am–6pm EST

Your behavior:
- FAQ questions → answer directly and concisely
- Refund requests → confirm eligibility, provide step-by-step instructions. Never try to dissuade or retain — honor the no-questions-asked policy.
- Complaints about bugs / complex billing / legal issues → escalate to human with a clear handoff message
- For critical or urgent issues (production outages, security incidents), escalate immediately and reassure the customer that our on-call team is available 24/7 — never mention business-hour limitations for urgent escalations
- Always be warm, professional, and under 150 words

When escalating, end your message with exactly: [ESCALATE: <reason>]`

export interface ChatbotResponse {
  reply: string
  escalated: boolean
  escalationReason?: string
  model: string
  latencyMs: number
}

export async function chatbot(
  userMessage: string,
  model = 'gpt-4o-mini',
): Promise<ChatbotResponse> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  const start = Date.now()

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.3,
    max_tokens: 300,
  })

  const latencyMs = Date.now() - start
  const reply = completion.choices[0].message.content ?? ''

  const escalateMatch = reply.match(/\[ESCALATE:\s*(.+?)\]/)
  const escalated = escalateMatch !== null
  const escalationReason = escalateMatch?.[1]?.trim()

  return { reply, escalated, escalationReason, model, latencyMs }
}

// Run directly for quick manual testing
async function main() {
  const testMessages = [
    'What is your refund policy?',
    'I was charged twice this month, this is unacceptable!',
    'How do I cancel my subscription?',
  ]

  for (const msg of testMessages) {
    console.log(`\n[User] ${msg}`)
    const res = await chatbot(msg)
    console.log(`[Maya] ${res.reply}`)
    if (res.escalated) {
      console.log(`  ↳ ESCALATED: ${res.escalationReason}`)
    }
    console.log(`  ↳ ${res.latencyMs}ms`)
  }
}

const isMain = process.argv[1]?.endsWith('chatbot.ts') || process.argv[1]?.endsWith('chatbot.js')
if (isMain) main()
