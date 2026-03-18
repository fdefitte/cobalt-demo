# cobalt-demo

> **Live demo**: Evaluate and compare AI chatbots in real-time from your IDE using [Cobalt](https://github.com/basalt-ai/cobalt).

This repo shows how François (or any customer) can use Cobalt to:
- **Test** a real AI chatbot on 10 realistic scenarios
- **Compare two models** side by side (e.g. gpt-4o-mini vs gpt-4o) and get an automated verdict
- **Run experiments from Claude Code** via the Cobalt MCP server — no context switching

The chatbot is Maya, Acme Corp's AI customer support agent. It handles FAQs, refund requests, and escalations to human agents.

---

## Setup (3 commands)

```bash
npm install
cp .env.example .env   # add your OPENAI_API_KEY
npx cobalt run experiments/chatbot-quality.cobalt.ts
```

That's it. You'll see scores for correctness, tone, and escalation accuracy.

---

## The Demo Flow

### Step 1 — Run the quality baseline
```bash
npx cobalt run experiments/chatbot-quality.cobalt.ts
```
Output: scores across 10 scenarios. Maya should hit ~85%+ on FAQ, lower on edge cases.

### Step 2 — The money shot: compare two models
```bash
npx cobalt run experiments/model-comparison.cobalt.ts
```
Runs the same 10 scenarios against `gpt-4o-mini` and `gpt-4o`. Side-by-side comparison printed to terminal.

### Step 3 — Open the visual dashboard
```bash
npx cobalt ui
```
Visit `http://localhost:3001` to see all runs, scores, and comparisons.

---

## From Claude Code (MCP)

Add the Cobalt MCP server to your Claude Code config:

```json
// .claude/settings.json or claude_desktop_config.json
{
  "mcpServers": {
    "cobalt": {
      "command": "npx",
      "args": ["@basalt-ai/cobalt", "mcp"],
      "env": {
        "OPENAI_API_KEY": "your-key-here"
      }
    }
  }
}
```

Then from the IDE, try these prompts:

### 🏆 Prompt 1 — Run and interpret
```
Run the model comparison experiment and tell me which model wins.
```
Claude will run both experiments, compare scores, and give you a verdict.

### 🔍 Prompt 2 — Diagnose failures
```
My chatbot scores 60% on correctness — analyze the failures and suggest 3 prompt improvements.
```
Claude will fetch the results, identify which scenarios failed, and propose specific fixes to `src/chatbot.ts`.

### 📊 Prompt 3 — Compare runs
```
Compare my last two runs and tell me if the prompt change I made improved the scores.
```
Claude will diff the two most recent runs and report regressions or improvements per evaluator.

---

## Project structure

```
cobalt-demo/
├── src/
│   └── chatbot.ts              # Maya — Acme Corp AI support chatbot
├── experiments/
│   ├── chatbot-quality.cobalt.ts    # Baseline: 10 scenarios, 3 evaluators
│   └── model-comparison.cobalt.ts  # gpt-4o-mini vs gpt-4o comparison
├── .cobalt/
│   ├── cobalt.config.ts        # Cobalt config (judge model, dashboard port)
│   ├── mcp-config.json         # MCP server config to paste into Claude Code
│   └── results/                # Local run history (auto-generated)
├── CLAUDE.md                   # Instructions for Claude Code
└── .env.example                # Required env vars
```

---

## Evaluators

| Evaluator | Type | What it measures |
|-----------|------|-----------------|
| `correctness` | LLM judge | Does the response accurately address the question? |
| `tone` | LLM judge | Is it warm, professional, and concise? |
| `escalation-accuracy` | Function | Does it escalate when it should (and only then)? |

Thresholds: all evaluators must score ≥ 0.70 for the CI check to pass.

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | ✅ | OpenAI API key (chatbot + LLM judge) |
| `ANTHROPIC_API_KEY` | Optional | For Anthropic model experiments |
| `BASALT_API_KEY` | Optional | Push results to Basalt cloud |

---

Built with [Cobalt](https://github.com/basalt-ai/cobalt) by [Basalt](https://getbasalt.ai).
