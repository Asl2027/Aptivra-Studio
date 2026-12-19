# Engineering notes

## API contracts

- `GET /api/status`: non-sensitive provider/model configuration and public-demo limit status.
- `POST /api/ai`: accepts `{ task, payload }` as JSON. Supported tasks: `explain`, `knowledge`, `qa`, `feedback`. The gateway validates input, reserves a public-demo quota slot, calls the selected provider, validates JSON, and returns a structured result. API keys never appear in a response.
- Upstream failures return bounded, allowlisted diagnostic metadata and trigger explicit local fallbacks.

## AI provider

Groq's OpenAI-compatible Chat Completions API with GPT-OSS 20B is configured for the live demo. Four task-specific JSON Schemas define the model output shape. OpenAI's Responses API is an optional separate adapter. The application never silently falls back to a paid provider.

## Shared quota

Public deployment uses a D1 database with the schema in `drizzle/0000_demo_quota.sql`. An atomic conditional SQLite upsert reserves a request before invoking an LLM. The cap counts attempted calls (including provider failures), enforcing both a UTC-day cap of 24 and a UTC-minute cap of 5. This is a conservative shared budget, not per-user fairness. Missing binding, SQL failure, or exhausted quota prevents upstream inference and preserves local functionality.

## Tests and future work

Tests verify deterministic scoring, edge cases, topic mastery, retrieval, triage, page rendering, answer submission, mock provider schemas, malformed responses, redaction and real SQLite quota checks. The actual hosted Groq feedback route has been live-tested. The UI is responsive, but not exhaustively tested across all browsers and devices.

Next: split the single Worker SPA into maintainable modules, formalize answer-bank review, add authenticated multi-user state and per-user quotas, evaluate grounded answer quality against a benchmark, and add an end-to-end browser test suite.

## Deployment portability

The source export omits the original deployment identity. For a new ChatGPT Site, provision a site and D1 binding, then use its generated hosting manifest. The local build falls back to the example manifest; it is not a claim that the package can deploy to any existing project without configuration.

## Public portfolio frontend

`docs/index.html` is a static export of the same app. `scripts/export-pages.mjs` regenerates it with the hosted API origin. The backend approves the specific GitHub Pages browser origin via `PORTFOLIO_ORIGIN`, and the same server-side key storage, input validation and shared quota apply to API requests. The hosted API remains separate from GitHub Pages.
