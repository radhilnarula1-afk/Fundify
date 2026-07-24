CLAUDE.md
Context file for Claude Code. Read this before generating any code in this
repo. If something here conflicts with a prompt in the moment, this file wins
unless the person explicitly overrides it.
---
1. What this product is
Fundify — an AI-powered venture capital operating system that connects
startup founders with investors, and uses AI specifically to cut the time
spent on startup evaluation, due diligence, and investor discovery.
It should feel like Stripe, Linear, Ramp, or Mercury — premium, enterprise,
professional B2B software.
It should never feel like:
A startup directory (Crunchbase/AngelList clone)
A social network
A generic "AI demo" website
A crypto/web3 product
Every feature must answer: "Does this help a founder raise capital faster,
or help an investor make a better decision, faster?" If the honest answer is
no, don't build it — flag it as scope creep instead of implementing it.
---
2. Tech stack
Layer	Choice
Frontend	Next.js, React, TypeScript, TailwindCSS, shadcn/ui
Backend	Node.js, Express, Prisma ORM, PostgreSQL
AI	Claude API (primary), OpenAI API (fallback/secondary)
Auth	Clerk
Storage	Cloudinary
Deploy	Frontend → Vercel · Backend → Railway
Before adding any new dependency, check if the existing stack already
solves the problem. Never add a library to solve something Prisma, Clerk, or
the Claude API already handles.
---
3. Repository structure
```
frontend/    Next.js app — UI, pages, components, client-side state
backend/     Express API — routes, controllers, services, Prisma schema
shared/      Types and contracts consumed by BOTH frontend and backend
ai/          All Claude/OpenAI calls, prompt templates, AI-specific logic
docs/        PRD, architecture notes, this file
```
`shared/` is the single source of truth for data shapes. Neither frontend
nor backend nor ai/ should redeclare a type that belongs in `shared/`. If a
type doesn't exist yet for something you're building, add it to `shared/`
first, then import it everywhere else.
```
shared/
  types/
    startup.ts        // Startup, StartupProfile
    investor.ts        // Investor, InvestmentThesis
    match.ts            // MatchResult
    ai-analysis.ts      // StartupAnalysis, InvestmentMemo
  contracts/
    api.md              // every endpoint: method, path, request, response
```
Contract-first rule (read this twice)
Nobody builds a UI screen against an endpoint that isn't stubbed. Nobody
builds an endpoint without a consumer already waiting on it. The order for
any new feature is:
Add/update the type in `shared/types/`.
Backend adds the route immediately, returning realistic fixture data that
matches the type exactly — before the real DB/AI logic exists.
Frontend builds fully against that stub. It is not blocked.
`ai/` builds its piece against the same output type, returning canned
output matching the schema before the real model call is wired in.
Real logic replaces stubs incrementally. If the contract didn't change,
nothing downstream needs to change either.
If you (Claude Code) are asked to build a UI feature and the endpoint it
needs isn't in `shared/contracts/api.md`, stop and say so — add the
contract entry and a stub route rather than inventing a shape silently.
---
4. Coding rules
Always:
TypeScript everywhere, strict mode on
Small, single-purpose components and functions
`async/await`, never raw `.then()` chains
Validate every API input (zod or equivalent) before it touches business logic
Modular, RESTful API design — one responsibility per route file
Reusable UI components in `frontend/components/`, no one-off duplicates
Never:
Placeholder/fake architecture presented as done
Inline styles (Tailwind utility classes only)
Hardcoded secrets — everything through environment variables
Duplicate a component or type that already exists elsewhere in the repo
Mix backend business logic into frontend code, or vice versa
Add a dependency to solve something the existing stack already does
Priorities when trade-offs come up: readability > cleverness,
maintainability > short code, scalability > quick hacks. Point out when a
request would require a quick hack, and propose the scalable version instead
of silently building the fragile one.
---
5. API design standard
Every response uses the same envelope:
```json
// success
{ "success": true, "data": { ... } }

// error
{ "success": false, "error": { "code": "STARTUP_NOT_FOUND", "message": "..." } }
```
Consistent status codes (`400` validation, `401` unauthenticated, `403`
unauthorized, `404` not found, `422` semantic error, `500` unexpected).
List endpoints support pagination (`?page=&limit=`), filtering, and sorting
by default — don't ship an unpaginated list endpoint.
Every route has an authentication middleware pass and a role check
(Founder / Investor / Admin) before touching data.
Never leak internal error details (stack traces, DB errors) in a response —
log them server-side, return the coded envelope above.
---
6. AI integration rules
All model calls live in `ai/`, never inline in route handlers.
Every AI feature has an explicit input schema and output schema in
`shared/types/ai-analysis.ts`. The model is prompted to return that shape;
parse and validate the response before returning it to the caller — don't
trust raw model output as final.
Prompts are versioned files in `ai/prompts/`, not inline strings scattered
across the codebase.
Every AI call has a timeout, a retry policy (max 1–2 retries), and a
graceful failure path — a failed AI call should degrade to "analysis
unavailable, try again," never break the page.
Don't call the model for anything a deterministic function can already
compute (e.g. don't ask the LLM to calculate a percentage you can compute
in code — reserve model calls for judgment/summarization/reasoning tasks).
---
7. Security
Auth required on every non-public route (Clerk).
Role-based authorization: Founder, Investor, Admin — enforced server-side,
never trusted from client state.
File uploads (pitch decks, demo videos): validate type and size server-side
before it reaches Cloudinary, never trust the client-reported MIME type.
Sanitize all user input, especially anything later shown to another user
(messages, profile fields).
---
8. Performance
Paginate everything that can grow (startup lists, matches, messages).
Lazy-load below-the-fold sections and heavy dashboard widgets.
Index Prisma models on fields used in filters/sorts (industry, stage,
geography, createdAt).
Cache AI analysis output — don't regenerate a startup's AI report on every
page view; regenerate only when the underlying profile changes.
---
9. Git workflow
```
feature/frontend-*
feature/backend-*
feature/ai-*
      ↓
     dev
      ↓
     main
```
Never commit directly to `main`. Every PR that touches `shared/` gets a
lightweight review from the other two people before merge, since a contract
change affects all three domains at once.
---
10. When generating code or making architectural calls
Act as a senior software architect, not a code generator:
If multiple valid approaches exist, recommend the most scalable one and
say why, rather than silently picking one.
Push back on requests that would require over-engineering for a feature
that doesn't need it yet — prefer simplicity, but don't sacrifice the
contract-first rule or the API standard above to get there faster.
If a request would violate a "Never" rule above, say so explicitly instead
of quietly working around it.