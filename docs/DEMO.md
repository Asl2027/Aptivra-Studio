# Three-minute reviewer walkthrough

Open [Aptivra Studio](https://aptivra-studio.aiswarya-5897.chatgpt.site).

1. **Overview (20 seconds).** Explain why scores are computed from a verified answer key, while AI provides guidance.
2. **Mock exam and practice (45 seconds).** Start a mock exam, answer a few questions, submit, and review the lowest topic. Select targeted practice. Sample attempt data is clearly marked.
3. **Knowledge assistant (35 seconds).** Use the sample question, ask the library, and inspect the cited passages. The response label shows live AI or local retrieval. This demonstrates the retrieve → generate → validate → cite pattern.
4. **Product engineering (50 seconds).** Use the sample feedback and analyze it. Inspect the category, priority and backlog item. Click QA test to hand it off. Run the reliability suite to distinguish actual assertions from suggestions.
5. **Reliability (30 seconds).** Open Integration & settings. Discuss secret management, provider timeouts, output schemas, explicit fallbacks and the shared demo quota.

If the daily or minute quota is exhausted, the app continues to work in clearly labeled local mode. It does not claim fallback text is live AI.

## Questions to be ready for

- Why shouldn't an LLM grade a question with a known answer?
- How does the retrieval ranker decide which passages to show? What is its limitation compared with vector search?
- How are output schemas validated, and what happens when the model refuses or returns invalid JSON?
- Why is a global atomic quota needed for a public demo?
- How would you expand the MVP into a multi-user product?
- Which tests are executable assertions, and which are only AI suggestions?

Be candid about AI-assisted development, the prototype's limitations, and the distinction between what you implemented, reviewed, and learned.
