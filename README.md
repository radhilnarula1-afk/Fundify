# Fundify OS — AI-Powered Venture Capital Operating System

**Fundify** is a full-stack, dual-sided Venture Capital Operating System designed to connect startup founders with institutional investors. It replaces noisy cold outreach with quantitative AI pitch-deck readiness audits, weighted investment thesis matching, lazy-generated IC investment memos, grounded data room due-diligence Q&A, semantic deal search (`pgvector`), and real-time deal room messaging.

---

## Table of Contents

- [Visual Walkthrough](#visual-walkthrough)
- [Core Architecture & Tech Stack](#core-architecture--tech-stack)
- [Monorepo Structure](#monorepo-structure)
- [How Fundify Works](#how-fundify-works)
  - [1. Role-Based Identity & Authentication](#1-role-based-identity--authentication)
  - [2. Founder Studio & AI Pitch Audit](#2-founder-studio--ai-pitch-audit)
  - [3. Investor Marketplace, Thesis Builder & Deal Room](#3-investor-marketplace-thesis-builder--deal-room)
  - [4. Matching Engine & Semantic Search](#4-matching-engine--semantic-search)
  - [5. Network Directory & Real-Time Deal Room Chat](#5-network-directory--real-time-deal-room-chat)
- [Frontend Routes](#frontend-routes)
- [Backend API Reference](#backend-api-reference)
- [Database & Data Persistence](#database--data-persistence)
- [Local Setup & Running the Project](#local-setup--running-the-project)
- [Workspace & Utility Scripts](#workspace--utility-scripts)
- [Current Architectural Notes & Roadmap](#current-architectural-notes--roadmap)

---

## Visual Walkthrough

### 1. Editorial Landing Page (`/` — Hero Section)
![Fundify Landing Page Hero](./docs/screenshots/01-landing-hero.jpg)
> **Caption — Landing Page Hero (`/`):** Entry point to Fundify OS. Introduces the platform's core value proposition ("Raise Capital Faster / Evaluate deal flow with institutional precision"), highlights the three core AI capabilities (*0–100% Investment Readiness Audit*, *Structured IC Memos*, and *Encrypted Data Room RAG*), and routes users directly to **Enter Founder Studio** (`/founder`) or **Explore Deal Flow Marketplace** (`/investor`).

---

### 2. Platform Standards & Verified Deal Flow Marketplace (`/` — Lower Section)
![Dual-Sided Enterprise Architecture and Marketplace](./docs/screenshots/02-platform-architecture.jpg)
> **Caption — Dual-Sided Architecture & Featured Deal Flow (`/`):** Explains the three operational modules (*01 / Founder Readiness: Data Room Audit*, *02 / Investor Discovery: Valuation & ARR Marketplace*, and *03 / Due Diligence: Zero-Trust Q&A*). Below it, the `FeaturedDeals` widget queries `GET /api/startups?publishedOnly=true`, sorts published startups by readiness score, and previews top deals—or prompts founders to register the first startup when the marketplace is empty.

---

### 3. Operating Protocol & Live Sample Audit Showcase (`/how-it-works` — Top Section)
![How Fundify Operates and Live Audit Demo](./docs/screenshots/03-how-it-works-audit.jpg)
> **Caption — How Fundify Operates (`/how-it-works`):** Provides direct onboarding actions (*Register Your Startup* and *Explore Deal Flow*) alongside an interactive sample audit showcase for *AetherHealth AI*. Displays a **92% Readiness Score** (`GaugeRing` component), pitch deck & demo video signal verification badges, verified raise/valuation cap/ARR/stage metrics, and an **AI Competitor Threat Matrix** (*Nuance DAX*, *Abridge AI*, *Suki.ai*).

---

### 4. Founder Operating Loop & Product Principles (`/how-it-works` — Lower Section)
![Founder Operating Loop and Operational Principles](./docs/screenshots/04-founder-loop-principles.jpg)
> **Caption — Founder Operating Loop & Scope (`/how-it-works`):** Breaks down the 4-stage founder workflow (**Step 01: Data Room Assembly** → **Step 02: AI Pitch Audit** → **Step 03: VC Publishing** → **Step 04: Direct Intros**) and clearly defines **What Fundify Is** (an institutional VC OS, quantitative pitch analyzer, and zero-trust data room engine) versus **What Fundify Is Not** (not a social network, generic chatbot, or cap-table/secondary trading tool).

---

### 5. Role-Based Institutional Authentication (`/login`)
![Role-Based Sign In Page](./docs/screenshots/05-role-based-login.jpg)
> **Caption — Role-Based Sign In (`/login`):** Enforces strict portal separation at login by requiring users to select either **Founder** (routes to `/founder` Founder Studio) or **Investor / VC** (routes to `/investor` Deal Flow Marketplace). Supports **Continue with Google** (Supabase OAuth via `/auth/callback`) as well as email/password sign-in and account creation, dynamically adapting input placeholders (`founder@startup.com` vs `partner@vc.com`) and persisting the active role into session state.

---

### 6. Startup Data Room Registration Overview (`/founder/new`)
![Register Startup Data Room](./docs/screenshots/06-register-data-room.jpg)
> **Caption — Register Startup Data Room (`/founder/new`):** Introduces founders to the 4 operational data pillars evaluated by the Fundify AI engine—**1. Company Identity & Logo**, **2. Market & Solution**, **3. Financial Metrics**, and **4. Direct File Uploads** (PDF pitch deck with server-side `pdf-parse` text extraction, product demo video URL, and co-founder avatars)—before launching the 4-step interactive registration wizard.

---

## Core Architecture & Tech Stack

| Layer | Technology | Role in Fundify |
| :--- | :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, TailwindCSS 3, Framer Motion, Lucide Icons | Editorial B2B dark/light UI, Founder Studio, Investor Marketplace, Modals, Real-time Chat |
| **Authentication** | `@supabase/supabase-js` (Email/Password + Google OAuth) | Client session & OAuth callback handling mirrored into session headers |
| **Backend API** | Node.js, Express 4, TypeScript (`tsx`) | REST API (`{ success, data \| error }` envelope), PDF parsing, auth middleware |
| **Real-Time** | Socket.io 4 (`socket.io` / `socket.io-client`) | Room-based live message delivery between founders and investors |
| **Database & Search** | PostgreSQL, Prisma ORM 5, `pgvector` (`vector(768)`) | User & Startup persistence + cosine similarity search (`<=>`) |
| **AI & Document Parsing** | Groq API (`llama-3.3-70b-versatile`) with deterministic heuristic fallback, `pdf-parse`, Multer | Startup audits, IC memos, data room Q&A, and server-side PDF text extraction |
| **Media Storage** | Cloudinary REST Upload API (with Base64 data URI fallback) | Pitch deck PDFs, company logos, and founder avatars |
| **Shared Contracts** | `@fundify/shared` & `@fundify/ai` | Single source of truth for TypeScript interfaces and weighted match scoring |

---

## Monorepo Structure

Managed as an **npm workspaces** monorepo (`shared`, `backend`, `frontend`, `ai`):

```text
fundify/
├── shared/                        # @fundify/shared — single source of truth for types & API contracts
│   ├── contracts/api.md           # Standard response envelope & endpoint specifications
│   └── types/                     # startup.ts, investor.ts, ai-analysis.ts, match.ts, message.ts, user.ts, common.ts
├── ai/                            # @fundify/ai — standalone deterministic thesis match engine
│   └── src/matchEngine.ts         # Weighted scoring (industry, stage, ticket, valuation, revenue, geography)
├── backend/                       # @fundify/backend — Express + Socket.io + Prisma API server
│   ├── prisma/schema.prisma       # PostgreSQL + pgvector schema
│   ├── data/                      # Local JSON persistence (investors, watchlist, messages, profiles)
│   ├── src/
│   │   ├── index.ts               # HTTP + Socket.io server & seed user bootstrap
│   │   ├── app.ts                 # Express middleware, CORS, 50MB JSON body limit, route mounting
│   │   ├── middleware/authContext.ts  # JWT / header user resolution & requireAuth / requireRole guards
│   │   ├── routes/                # auth, startups, investors, ai, messages, users, upload, network
│   │   ├── controllers/           # startupController, investorController, aiController, messageController
│   │   ├── services/              # startupService, investorService, aiService, messageService
│   │   └── fixtures/mockData.ts   # Seeded startups, investors, mock analyses & memos
│   ├── dedup_startups.js          # Utility script to purge duplicate startups in DB
│   ├── migrate_json_to_db.js      # Utility script to migrate backend/data/*.json to PostgreSQL
│   └── seed_user.js               # Utility script to seed test investor/startup records
├── frontend/                      # @fundify/frontend — Next.js 14 App Router application
│   ├── src/app/                   # 13+ App Router pages (Landing, Founder, Investor, Network, Messages, Auth)
│   ├── src/components/            # Navbar, ProfileEditor, GaugeRing, InvestmentMemoModal, DueDiligenceModal, etc.
│   └── src/lib/                   # api.ts, supabase.ts, session.ts, match.ts, uploadMedia.ts
├── docs/screenshots/              # README visual walkthrough screenshots
├── CLAUDE.md                      # Product directives, coding standards & contract-first guidelines
├── context.md                     # Detailed project architecture & handoff ledger
└── package.json                   # Root workspace scripts
```

---

## How Fundify Works

### 1. Role-Based Identity & Authentication
- Users select **Founder** or **Investor / VC** on `/login` and authenticate via **Supabase** (`signInWithPassword`, `signUp`, or `signInWithOAuth` for Google redirecting to `/auth/callback`).
- For local development/testing without live Supabase credentials, `/login` also supports a fallback local session (`mock-jwt-token-fundify-2026`).
- `persistSession()` in `frontend/src/lib/session.ts` mirrors the user's email and selected role to `localStorage` (`fundify_user_email`, `fundify_user_role`).
- Every API call via `frontend/src/lib/api.ts` attaches `x-user-id` and `x-user-role` headers, which the backend `authContext` middleware resolves against the `User` table in PostgreSQL.

### 2. Founder Studio & AI Pitch Audit
1. **Data Room Onboarding (`/founder/new` & `/founder/builder`):**
   - Founders complete a 4-step wizard covering company identity/logo, problem/solution/TAM, financials (MRR/ARR, MoM growth, stage, raise target, valuation cap), and data room uploads.
   - Uploading a PDF pitch deck calls `POST /api/upload/pdf`, where Multer buffers the file (up to 25 MB), `pdf-parse` (`PDFParse`) extracts its full text server-side for downstream AI analysis, and the file is uploaded to Cloudinary (falling back to a Base64 data URI if Cloudinary is unconfigured).
   - Saving a startup triggers `StartupService.create()` / `update()`, which computes a baseline readiness score (up to 98%), generates a 768-dimension vector embedding, and stores the record in PostgreSQL.
2. **Founder Studio (`/founder`):**
   - Supports switching between multiple owned startups, toggling marketplace visibility (`POST /api/startups/:id/publish`), and viewing matched VCs.
3. **Deep AI Readiness Audit (`/founder/analysis`):**
   - Calls `POST /api/ai/analyze-startup` to prompt Groq (`llama-3.3-70b-versatile`) for a structured `StartupAnalysis` JSON report containing:
     - Overall `readinessScore` (0–100) & `executiveSummary`
     - `categoryScores`, `strengths`, `weaknesses`, and categorized `risks` (`MARKET`, `FINANCIAL`, `PRODUCT`, `EXECUTION`, `COMPETITION`)
     - `competitors` threat matrix (`HIGH` / `MEDIUM` / `LOW` threat level + differentiation)
     - `jobMarketSignal` (hiring demand & talent availability) and 6 `parameterRatings`
     - Automatic heuristic fallback if `GROQ_API_KEY` is missing or an API call fails.

### 3. Investor Marketplace, Thesis Builder & Deal Room
1. **5-Section Mandate Builder (`/investor/thesis`):**
   - Investors define firm identity, target industries, preferred funding stages (`PRE_SEED` to `GROWTH`), business models, check-size range (`ticketSizeMin`–`ticketSizeMax`), `maxValuationCap`, `minRevenue`, target geographies, and `riskAppetite` (`LOW` | `BALANCED` | `HIGH`).
2. **Deal Flow Marketplace (`/investor`):**
   - Lists published startups with live filters for keywords, funding stage, max valuation cap, and minimum revenue, plus a **Starred** watchlist toggle (`/api/investors/watchlist`).
   - Displays a real-time **Match %** badge on every card computed against the investor's saved thesis.
3. **Startup Deal Room (`/investor/startup/[id]`):**
   - **Inspect AI Memo:** Lazy-loaded via `POST /api/ai/generate-memo`. Generates an Investment Committee briefing with `recommendation` (`STRONG_BUY` | `BUY` | `WATCH` | `PASS`), market/revenue/competitive analysis, key risks, partner questions, and one-click Markdown Copy/Export.
   - **Data Room Q&A:** Interactive modal (`POST /api/ai/due-diligence`) that interrogates the startup's profile and extracted pitch deck text to return grounded answers, document source excerpts, relevance scores, and confidence ratings.

### 4. Matching Engine & Semantic Search
- **Weighted Thesis Match Scoring:** Computes a 0–100% score across 6 weighted dimensions:
  - **Industry alignment:** 25%
  - **Funding stage:** 20%
  - **Ticket size vs. raise amount:** 15%
  - **Valuation cap ceiling:** 15%
  - **Minimum revenue threshold:** 15%
  - **Geography:** 10%
- **Semantic Vector Search (`pgvector`):** When a `search` query is supplied to `GET /api/startups?search=...`, `StartupService.getAll` computes a 768-dimension vector via `AIService.getEmbedding()` and ranks startups in PostgreSQL using cosine distance (`ORDER BY "embedding" <=> CAST($vector AS vector) LIMIT 15`), falling back to Prisma case-insensitive text search if needed.

### 5. Network Directory & Real-Time Deal Room Chat
- **Network Directory (`/network`):** `GET /api/network` aggregates verified founders (derived from published startups and their lead team members) and saved investor profiles, automatically excluding the currently signed-in user on the client.
- **Real-Time Messaging (`/messages`):** Combines REST persistence (`/api/messages/*`) with Socket.io channels. On connect, each client emits `join` with its `userId`; sending a message via `POST /api/messages/send` saves it and emits a `message` event to both sender and recipient rooms in real time.

---

## Frontend Routes

| Route | Portal | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Editorial landing page & top featured deals |
| `/how-it-works` | Public | Operating protocol, scope, and *AetherHealth AI* 92% sample audit |
| `/login` | Auth | Role-based sign in / sign up (Email + Google OAuth) |
| `/auth/callback` | Auth | Supabase OAuth callback & role persistence |
| `/founder` | Founder | Founder Studio dashboard, multi-startup switcher, publish toggle, VC matches |
| `/founder/new` | Founder | 4-step Startup Data Room registration wizard |
| `/founder/builder` | Founder | Edit existing startup data room parameters, team & uploads |
| `/founder/analysis` | Founder | Deep AI Readiness Audit, 6-parameter bars, competitor threat & hiring signals |
| `/founder/profile` | Founder | Founder identity profile editor |
| `/investor` | Investor | Institutional Deal Flow Marketplace with filters, watchlist & match badges |
| `/investor/thesis` | Investor | 5-section Investment Thesis & Mandate Builder |
| `/investor/startup/[id]` | Investor | Startup Deal Room with lazy IC Memo, Data Room Q&A, watchlist & chat link |
| `/investor/profile` | Investor | Investor identity profile editor |
| `/network` | Shared | Searchable Founder & VC Directory |
| `/messages` | Shared | Real-time Socket.io Deal Room Chat |

---

## Backend API Reference

All endpoints follow the standard JSON envelope defined in [shared/contracts/api.md](./shared/contracts/api.md):

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": { "code": "ERROR_CODE", "message": "..." } }
```

| Prefix | Endpoints | Description |
| :--- | :--- | :--- |
| **Health** | `GET /health` | Service health check |
| **Auth** | `POST /api/auth/google-sync`, `POST /api/auth/set-role`, `GET /api/auth/me` | User sync, role assignment, current user lookup |
| **Startups** | `GET /api/startups`, `GET /api/startups/mine`, `GET /api/startups/:id`, `POST /api/startups`, `PUT /api/startups/:id`, `POST /api/startups/:id/publish` | Startup CRUD, semantic/filtered search, ownership-checked updates & publishing |
| **Investors** | `GET /api/investors/me`, `POST /api/investors`, `GET /api/investors/matches`, `GET /api/investors/watchlist`, `POST /api/investors/watchlist/:startupId` | Investor thesis management, VC matching, and watchlist toggling |
| **AI** | `POST /api/ai/analyze-startup`, `POST /api/ai/generate-memo`, `POST /api/ai/due-diligence` | Groq-powered startup audits, IC memos, and grounded data room Q&A |
| **Messages** | `GET /api/messages/conversations`, `GET /api/messages/thread/:recipientId`, `POST /api/messages/send` | Direct messaging threads & real-time Socket.io dispatch |
| **Users** | `GET /api/users/profile`, `POST /api/users/profile` | Personal profile retrieval and updates |
| **Upload** | `POST /api/upload/pdf`, `POST /api/upload/image` | Multer memory upload (25 MB cap), `pdf-parse` extraction, Cloudinary upload |
| **Network** | `GET /api/network` | Aggregated directory of published founders and investors |

---

## Database & Data Persistence

- **PostgreSQL + Prisma (`backend/prisma/schema.prisma`):** Defines `User`, `Startup` (including `embedding Unsupported("vector(768)")`), `Investor`, `MatchResult`, `StartupAnalysis`, `InvestmentMemo`, `Watchlist`, and `Message`.
- **Current Persistence Split:**
  - `User` and `Startup` (including vector embeddings) are persisted in **PostgreSQL via Prisma**.
  - `Investor` profiles, `Watchlist`, `Message`, and `UserProfile` are currently persisted to local JSON files under `backend/data/` (`investors.json`, `watchlist.json`, `messages.json`, `profiles.json`), while generated AI reports/memos are cached in memory (`MOCK_ANALYSES`, `MOCK_MEMOS`).
  - A migration script (`backend/migrate_json_to_db.js`) is included to move JSON records into the corresponding PostgreSQL tables.

---

## Local Setup & Running the Project

### Prerequisites
- **Node.js** v20+ and **npm**
- **PostgreSQL** with the **`pgvector`** extension enabled (`CREATE EXTENSION IF NOT EXISTS vector;`)
- **Supabase** project (for Auth URL & anon key)
- **Groq API Key** (optional—falls back to deterministic heuristics if omitted)
- **Cloudinary** credentials (optional—falls back to Base64 data URIs if omitted)

### 1. Install Dependencies & Build Shared Packages
```bash
npm install
npm run build:shared
npm run build:ai
```

### 2. Configure Environment Variables

Create **`backend/.env`**:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:password@localhost:5432/fundify"
GROQ_API_KEY="your-groq-api-key"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
```

Create **`frontend/.env.local`**:
```env
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
NEXT_PUBLIC_SOCKET_URL="http://localhost:5000"
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### 3. Initialize the Database
```bash
npm --workspace=backend run prisma:generate
npm --workspace=backend run prisma:push
```

### 4. Start Development Servers
Run backend (port `5000`) and frontend (port `3000`) in separate terminals:
```bash
# Terminal 1 — Express + Socket.io API
npm run dev:backend

# Terminal 2 — Next.js App Router
npm run dev:frontend
```

Open **http://localhost:3000** in your browser. On startup, the backend automatically seeds test accounts (`abcd1@gmail.com` as Founder and `investor-user-1` / `Vanguard Cyber & Health Ventures` as Investor).

---

## Workspace & Utility Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev:backend` | Run Express + Socket.io server in watch mode (`tsx watch src/index.ts`) |
| `npm run dev:frontend` | Run Next.js dev server on port 3000 |
| `npm run build` | Build `shared`, `ai`, `backend`, and `frontend` in dependency order |
| `node backend/migrate_json_to_db.js` | Migrate `backend/data/*.json` into PostgreSQL via Prisma |
| `node backend/dedup_startups.js` | Remove duplicate startup records in PostgreSQL |
| `node backend/seed_user.js` | Seed sample investor & startup test records |

---

## Current Architectural Notes & Roadmap

- **Auth Hardening:** `backend/src/middleware/authContext.ts` currently uses `jwt.decode` and falls back to trusting `x-user-id` / `x-user-role` headers; production deployment should verify Supabase JWT signatures and remove the local mock session fallback in `frontend/src/app/login/page.tsx`.
- **Unified Persistence:** Migrate `investorService.ts`, `messageService.ts`, `userRoutes.ts`, and `aiService.ts` caches (`MOCK_ANALYSES`, `MOCK_MEMOS`) from JSON/in-memory stores to the Prisma models already defined in `schema.prisma`.
- **Real Vector Embeddings:** Replace the deterministic word-hash in `AIService.getEmbedding()` with a hosted embedding model for true semantic similarity in `pgvector`.
- **Single Match Engine:** Consolidate the duplicated match-scoring logic (`ai/src/matchEngine.ts`, `backend/src/services/aiService.ts`, and `frontend/src/lib/match.ts`) to import directly from `@fundify/ai`.
