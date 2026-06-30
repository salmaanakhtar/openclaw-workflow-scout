# OpenClaw Workflow Scout

OpenClaw Workflow Scout is a small practical project for Elchai Group. It shows how an AI model can help teams identify, structure, and review internal automation opportunities before investing engineering time.

The prototype uses **Qwen3.6 Plus through OpenRouter** as the intended model. If no API key is configured, the app returns a local sample response so the workflow can still be reviewed.

## Selected Model / Tool

- **Model:** `qwen/qwen3.6-plus`
- **Provider:** OpenRouter
- **Why this model:** Qwen3.6 Plus is positioned for agentic and practical workflow tasks, and OpenRouter provides an OpenAI-compatible API that can be integrated into prototypes quickly.

## What The Tool Does

The assistant collects a department, workflow pain point, data sensitivity level, and current tools. It then generates:

- A short automation workflow title
- Practical automation steps
- Benefits for the business
- Risk controls
- A limited pilot recommendation
- Suggested pilot success metrics

## Practical Project Output

The submitted project is a landing page and interactive workflow demo:

- **Headline:** OpenClaw Workflow Scout
- **Subheadline:** AI-assisted workflow triage for automation opportunities
- **Problem:** Teams often describe workflow pain points informally, making it hard to decide what is safe or valuable to automate.
- **Solution:** Use Qwen3.6 Plus as a first-pass analyst that drafts structured automation briefs for human review.
- **Three benefits:** faster triage, risk visibility, and clearer pilot planning.
- **Call to action:** Run workflow scout.
- **Basic layout:** Hero section, problem/solution section, benefits, interactive form, generated recommendation, and use-case summary.

## Use Case For Elchai Group

Elchai teams could use this as an internal automation intake assistant. A department submits a repetitive process, and the assistant produces a first draft that Engineering, IT, Product, Finance, Strategy, or Operations can review.

Example:

> Operations submits a vendor onboarding workflow. The assistant drafts automation steps, identifies privacy and integration risks, and recommends whether the idea should be tested as a limited internal pilot.

## Departments That May Benefit

- **Engineering:** clearer automation briefs before implementation.
- **IT / Infrastructure:** early visibility into data, access, and integration risks.
- **Product:** faster evaluation of internal tooling ideas.
- **Finance:** structured review before automating cost-sensitive workflows.
- **Strategy:** comparison of automation opportunities by business value.
- **Operations:** reduced manual coordination for repeated processes.

## Risks And Limitations

- **Privacy:** sensitive client, financial, contract, or credential data should not be sent to the model during early testing.
- **Security:** API keys must stay server-side and should never be exposed in browser code.
- **Accuracy:** model output may be incomplete or incorrect, so human review is required.
- **Hallucination risk:** the model may invent constraints, tools, or business details if prompts are vague.
- **Reliability:** external model availability, latency, and rate limits may affect usage.
- **Integration difficulty:** connecting real company tools requires access control, logging, and approval workflows.
- **Cost:** usage should be monitored before any wider rollout.

## Final Recommendation

Use Qwen3.6 Plus through OpenRouter **only for limited internal testing** at first. The pilot should use non-sensitive sample workflows, require human approval, and measure whether the assistant saves time without increasing privacy or reliability risk.

## How To Run

```bash
npm start
```

Open:

```text
http://localhost:4173
```

To enable the live OpenRouter call:

```bash
copy .env.example .env
```

Then add:

```text
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=qwen/qwen3.6-plus
```

Restart the server after updating `.env`.

## Test

```bash
npm test
```

## Prompts And Tools Used

- Challenge PDF supplied by Elchai Group.
- ChatGPT / Codex for planning, implementation support, and documentation drafting.
- OpenRouter documentation for API integration pattern: https://openrouter.ai/docs/quickstart
- Qwen3.6 Plus model page for model selection: https://openrouter.ai/qwen/qwen3.6-plus
- GitHub CLI for repository publishing.

Core prompt pattern used by the prototype:

```text
Recommend a safe AI-agent workflow pilot using Qwen3.6 Plus through OpenRouter.
Return concise JSON with summary, workflow, departments, automation steps, benefits, risk controls, recommendation, and pilot metrics.
```
