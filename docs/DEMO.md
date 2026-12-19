# Three-minute reviewer walkthrough

Open [Aptivra Studio](https://asl2027.github.io/Aptivra-Studio/).

1. **Overview (20 seconds).** Explain why scores are computed from a verified answer key, while AI provides guidance.
2. **Mock exam and practice (45 seconds).** Start a mock exam, answer a few questions, submit, and review the lowest topic. Select targeted practice. Sample attempt data is clearly marked.
3. **Knowledge assistant (35 seconds).** Use the sample question, ask the library, and inspect the cited passages. The response label shows live AI or local retrieval. This demonstrates the retrieve → generate → validate → cite pattern.
4. **Product engineering (50 seconds).** Use the sample feedback and analyze it. Inspect the category, priority and backlog item. Click QA test to hand it off. Run the reliability suite to distinguish actual assertions from suggestions.
5. **Reliability (30 seconds).** Open Integration & settings. Discuss secret management, provider timeouts, output schemas, explicit fallbacks and the shared demo quota.
