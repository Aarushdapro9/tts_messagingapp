# Optional History AI feedback

Automatic feedback is disabled by default and covers only the nine original
History mock questions. Official past-paper questions remain self-marked.

The server uses Cloudflare Llama 3.3 70B Instruct FP8 Fast by default and can fall back to Groq when the first has a temporary
availability or rate-limit failure. A student must consent to processing by
both providers before requesting feedback. The server checks that the answer
matches the student's saved, submitted mock; it sends no student identifier.
Provider output is validated and the result is labelled as an estimate.

Before enabling, the owner must verify that **both provider accounts are on
free plans**, review data-processing terms, and arrange an independent marking
accuracy review. No model is guaranteed to mark accurately. Per-provider free
allowances are shared with other applications and can change. The app's
request caps do not prove that a paid provider account cannot incur charges.

For a server operator who has completed those checks, configure server-only
environment variables (never commit values or place them in frontend code):

- `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_AI_TOKEN`
- `GROQ_API_KEY`
- `AI_EXAMINER_FREE_TIER_CONFIRMED=true`
- `AI_EXAMINER_ENABLED=true`

Leave either provider's credentials unset to use the other alone. The owner must also enable marking in Study administration, where provider order and daily limits can be configured. To disable
all external calls, remove or set `AI_EXAMINER_ENABLED=false`. On Vercel,
the endpoint requires the configured Supabase store for atomic quota
reservations and fails closed without it. The application reserves at most
20 provider calls per UTC day globally and five per student; a fallback
consumes another reservation. Other applications using the same provider
account are outside these limits.

The examiner has been tested with simulated provider responses only. A separate
non-personal Groq connectivity check succeeded, but did not test examiner output.
No live examiner accuracy checks have been performed.
Feedback is saved with the student's account and self-marking remains available.
Real provider verification, independent benchmarking, official question-specific
rubrics, answer resubmission and an Ollama integration remain outstanding.

For preview acceptance, use an isolated database and confirm the provider plan
and provider-side spending controls before running non-personal test responses.
The application call quota does not track other consumers or guarantee zero cost.
The preview must not use production student data. Do not enable student access
until the question-specific rubrics and independently marked benchmarks have
been reviewed. Official PPQs remain self-marked until authorised rubrics exist.
