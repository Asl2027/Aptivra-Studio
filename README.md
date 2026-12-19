# Aptivra Studio

**Adaptive learning meets product engineering.** Aptivra connects a learner's mock exam, targeted practice, knowledge assistant, code QA and feedback backlog in one independently designed portfolio prototype.

## 🚀 Live application — start here

**[Launch Aptivra Studio in your browser](https://aptivra-studio.aiswarya-5897.chatgpt.site)**

No installation or sign-in is required. This is the public hosted demo for reviewers; use this link, not a localhost address. Live AI requests share a limited free-tier quota.

[Demo walkthrough](docs/DEMO.md) · [Engineering notes](docs/ENGINEERING.md)

## Why Aptivra?

Exam platforms need dependable assessment and useful learning guidance. Product teams also need a way to identify learner problems, prioritize them, and verify fixes.

Aptivra explores both sides of that loop. Verified answer keys determine grades; a language model enhances explanations, grounded knowledge answers, code-review suggestions and structured feedback triage. AI does not decide the score.

## What to try

| Workspace | Workflow |
| --- | --- |
| Mock exams | Take a timed software engineering assessment; submit and review deterministic scores. |
| Adaptive practice | Prioritize the weakest assessed topic and questions missed in earlier attempts. |
| Knowledge assistant | Import text, Markdown or CSV; ask a question and inspect the ranked source passages. |
| QA lab | Review a JavaScript snippet with static rules, request AI-assisted test suggestions, and execute the actual reliability suite. |
| Feedback studio | Classify a learner report, edit its priority/status and send it to QA as a regression-test proposal. |

Sample data is clearly labeled. Progress and workspace content remain in your browser.

## Architecture

```mermaid
flowchart LR
    Learner[Browser workspace] --> Exam[Verified scoring]
    Exam --> Practice[Adaptive practice]
    Learner --> Retrieval[Lexical source retrieval]
    Retrieval --> Gateway[Server-side AI gateway]
    Learner --> Gateway
    Gateway --> Limit[Atomic shared quota]
    Limit --> Groq[Groq / GPT-OSS 20B]
    Groq --> Validate[Schema and citation validation]
    Validate --> Learner
    Gateway --> Fallback[Safe local fallback]
    Fallback --> Learner
    Learner --> Backlog[Feedback backlog]
    Backlog --> QA[QA lab]
```

### Engineering decisions

- **Deterministic business logic:** grades, topic accuracy and practice recommendations use verified data.
- **Server-side provider adapters:** Groq is the free-tier default; OpenAI is an optional explicitly selected provider. Credentials never enter client code.
- **Structured outputs:** each task has a JSON Schema, payload limits, output validation, and a timeout.
- **Grounded answers:** a lexical ranker selects up to three passages; the model is constrained to those passages and returned citation numbers are validated.
- **Resiliency:** a failed or unavailable model results in an explicitly labeled local alternative, not a simulated live response.
- **Public demo guardrails:** an atomic D1/SQLite counter gates requests across visitors (24 per UTC day, 5 per UTC minute). Fail closed if the counter is unavailable.
- **Privacy by design for the MVP:** localStorage for learning records; quota database contains only counters, not visitor IPs or content. Live requests send relevant input to the chosen provider. Avoid confidential or personal data.

## Developer setup — run locally (optional)

Node.js 22+ (22.13+ recommended). No app dependencies need installation.

```bash
npm run dev
```

After the server starts, open the address printed in your terminal (normally port \`3000\` on \`localhost\`). This address works only on the same computer while the development server is running. If you simply want to review the application, use the hosted demo link at the top instead. The local app works in fallback mode without an API key.

To enable Groq on a trusted development machine, set these through secure environment management (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `AI_PROVIDER` | `groq` |
| `GROQ_MODEL` | `openai/gpt-oss-20b` |
| `GROQ_API_KEY` | **Secret** API key from GroqCloud |
| `PUBLIC_DEMO` | `true` for a hosted public demo with a D1 binding |

For example, on your own machine, use Node's `--env-file=.env.local` with `scripts/dev.mjs` after creating a private ignored env file. Never paste a real key into source, README screenshots, an issue, or a Git commit.

## Quality checks

```bash
npm test
npm run build
npm run validate
```

The included GitHub Actions workflow repeats these checks on pushes and pull requests. The tests cover nine core assertions, route rendering, assessment submission, input validation, mocked provider responses, malformed output, diagnostics redaction, provider selection, and actual SQLite cap enforcement (including a fail-closed condition). A live Groq feedback classification was also verified on the hosted version.

## Scope and limitations

This is a portfolio MVP, not a production exam engine: 16 original technical questions, browser-local persistence, text-only document imports, lexical rather than embedding-based retrieval, and a shared limited demo. Model suggestions are not guaranteed correct and are not executed as code. A production version would need per-user state, role-based controls, monitoring, expanded assessment content, accessibility/security review and stronger per-visitor abuse protection.

This independent project is not affiliated with DIVIC or DPro EXAM. The code was developed with AI assistance; the portfolio owner should review and understand the architecture before presenting it.
