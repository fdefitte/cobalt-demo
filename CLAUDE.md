# CLAUDE.md — Cobalt Demo

You are working in a **Cobalt AI evaluation demo** for Acme Corp's customer support chatbot.

## What's here

| File | Purpose |
|------|---------|
| `src/chatbot.ts` | The AI chatbot (`chatbot(message, model?)`) |
| `experiments/chatbot-quality.cobalt.ts` | Baseline quality test — 10 scenarios, 3 evaluators |
| `experiments/model-comparison.cobalt.ts` | Model A vs B comparison (gpt-4o-mini vs gpt-4o) |
| `.cobalt/cobalt.config.ts` | Cobalt configuration |

## Running experiments

```bash
# Run quality baseline
npx cobalt run experiments/chatbot-quality.cobalt.ts

# Run model comparison (THE DEMO)
npx cobalt run experiments/model-comparison.cobalt.ts

# Run all experiments
npx cobalt run experiments/

# Open local results dashboard
npx cobalt ui
```

## MCP tools available (via Cobalt MCP server)

- `run_experiment` — run an experiment file and get results
- `list_experiments` — list available experiment files
- `get_results` — fetch results from a previous run
- `compare_runs` — compare two runs side by side
- `get_dataset` — inspect dataset items

## What to do when asked to evaluate the chatbot

1. Run `run_experiment` with `experiments/chatbot-quality.cobalt.ts`
2. Read the scores for `correctness`, `tone`, and `escalation-accuracy`
3. Identify failing items (score < 0.7)
4. Suggest prompt improvements to `src/chatbot.ts`

## What to do when asked to compare models

1. Run `run_experiment` with `experiments/model-comparison.cobalt.ts`
2. Use `compare_runs` to compare the two experiment runs
3. Report: which model scores higher on correctness, tone, escalation-accuracy
4. Give a verdict: "gpt-4o wins on correctness (0.92 vs 0.78) but gpt-4o-mini is 3x faster"

## Environment

- `OPENAI_API_KEY` — required for chatbot + LLM judge
- `ANTHROPIC_API_KEY` — optional (for Anthropic model variant)
- `BASALT_API_KEY` — optional (push results to cloud)

## Key chatbot behaviors to test

- Refund eligibility: must confirm 30-day window
- Escalation trigger: billing disputes + critical bugs → must include `[ESCALATE: reason]`
- Tone: warm, professional, under 150 words
