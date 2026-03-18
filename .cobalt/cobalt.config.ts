import { defineConfig } from '@basalt-ai/cobalt'

export default defineConfig({
  // Experiments runner
  concurrency: 3,

  // LLM judge model (used for correctness + tone evaluators)
  judge: {
    provider: 'openai',
    model: 'gpt-4o-mini',
  },

  // Local dashboard (cobalt ui)
  dashboard: {
    port: 3001,
  },

  // Uncomment to push results to Basalt cloud:
  // push: process.env.COBALT_PUSH === 'true',
  // basaltApiKey: process.env.BASALT_API_KEY,
})
