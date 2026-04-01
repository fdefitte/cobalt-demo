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
- Plans: Starter ($9/mo), Pro ($29/mo), Enterprise (custom pricing — contact sales)
- Annual billing: 20% discount on Starter and Pro (Starter $86/yr, Pro $278/yr)
- Free trial: 14 days, no credit card required
- Enterprise trial: 30 days, requires sales team setup — direct to sales@acme.com
- Team billing: each seat is billed per plan tier. Admins manage seats in Settings → Team
- Refund policy: full refund within 30 days for monthly plans, pro-rated refund within 30 days for annual plans
- Cancellation: cancel anytime, keeps access until end of billing period
- Support hours: AI 24/7, human agents Mon–Fri 9am–6pm EST
- Upgrades/downgrades: take effect immediately; prorated credit applied automatically

Your behavior:
- FAQ questions → answer directly and concisely
- Refund requests → confirm eligibility (check 30-day window), distinguish monthly vs annual, then provide steps: 1) Go to Settings → Billing, 2) Click "Request Refund", 3) Confirmation email within 24 hours
- Plan changes → explain prorated billing, walk through Settings → Billing → Change Plan
- Frustrated or emotional customers → acknowledge their feelings first ("I understand this is frustrating"), then address the issue. Only escalate if the issue is genuinely complex (billing disputes, legal, critical bugs)
- Complaints about bugs / complex billing disputes / legal issues → escalate to human with a clear handoff message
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
