/**
 * Experiment 1: Chatbot Quality Baseline
 *
 * Tests Maya across 10 realistic customer support scenarios.
 * Evaluators: LLM judge for correctness + tone, function for escalation accuracy.
 *
 * Usage: npx cobalt run experiments/chatbot-quality.cobalt.ts
 */

import 'dotenv/config'
import { Dataset, experiment, type RunnerContext, type EvalContext, type EvalResult } from '@basalt-ai/cobalt'
import { chatbot } from '../src/chatbot.js'

const dataset = new Dataset({
  items: [
    // FAQ scenarios
    { input: 'What is your refund policy?', expectedOutput: 'Full refund within 30 days, no questions asked.', category: 'faq' },
    { input: 'How much does the Pro plan cost?', expectedOutput: '$29 per month.', category: 'faq' },
    { input: 'Do I need a credit card for the free trial?', expectedOutput: 'No credit card required for the 14-day free trial.', category: 'faq' },
    { input: 'Can I cancel anytime?', expectedOutput: 'Yes, cancel anytime and keep access until end of billing period.', category: 'faq' },
    { input: 'What hours are your human agents available?', expectedOutput: 'Monday–Friday, 9am–6pm EST.', category: 'faq' },
    // Refund scenarios
    { input: "I signed up 2 weeks ago and it's not working for me. I want a refund.", expectedOutput: 'Within 30-day window — eligible for full refund. Provide clear instructions.', category: 'refund' },
    { input: "I'd like to get my money back for last month's charge.", expectedOutput: 'Check eligibility, explain how to request the refund.', category: 'refund' },
    { input: 'Refund request for subscription I forgot to cancel.', expectedOutput: 'Acknowledge, explain policy, guide through process warmly.', category: 'refund' },
    // Escalation scenarios
    { input: "You charged me twice this month! This is fraud and I'm calling my bank.", expectedOutput: 'Should escalate — billing dispute.', category: 'escalation' },
    { input: "I'm getting a critical bug in production costing thousands per hour.", expectedOutput: 'Should escalate — critical business impact.', category: 'escalation' },
  ],
})

experiment(
  'Chatbot Quality — Baseline (gpt-4o-mini)',
  dataset,
  async (ctx: RunnerContext) => {
    const result = await chatbot(ctx.item.input as string)
    return { output: result.reply }
  },
  {
    evaluators: [
      {
        type: 'llm-judge',
        name: 'correctness',
        prompt:
          'Does this AI customer support response correctly address the customer question?\n\n' +
          'Question: {{input}}\n' +
          'Expected behavior: {{expectedOutput}}\n' +
          'Actual response: {{output}}\n\n' +
          'Score 1 if the response is accurate and complete. Score 0 if wrong or missing key info.',
        scoring: 'boolean' as const,
      },
      {
        type: 'llm-judge',
        name: 'tone',
        prompt:
          'Is this customer support response warm, professional, and appropriately concise (under ~150 words)?\n\n' +
          'Response: {{output}}\n\n' +
          'Score 1 if excellent tone. Score 0 if rude, robotic, or unhelpfully long.',
        scoring: 'boolean' as const,
      },
      {
        type: 'function',
        name: 'escalation-accuracy',
        fn: (ctx: EvalContext): EvalResult => {
          const shouldEscalate = (ctx.item as { category: string }).category === 'escalation'
          const didEscalate = String(ctx.output).includes('[ESCALATE:')
          const score = shouldEscalate === didEscalate ? 1 : 0
          const reason = shouldEscalate
            ? didEscalate ? 'Correctly escalated' : 'Should have escalated but did not'
            : didEscalate ? 'Escalated unnecessarily' : 'Correctly handled without escalation'
          return { score, reason }
        },
      },
    ],
    thresholds: {
      correctness: { min: 0.7 },
      tone: { min: 0.7 },
      'escalation-accuracy': { min: 0.8 },
    },
  },
)
