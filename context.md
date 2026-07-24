# Fundify — Complete Master Context & Agent Handoff Ledger
**Project:** Fundify (AI-Powered Venture Capital Operating Infrastructure)  
**Last Updated:** 2026-07-22  
**Target Audience:** AI Coding Assistants / Pair Engineers taking over development  

---

## 1. Executive Summary & Core Product Philosophy

### What is Fundify?
Fundify is an **AI-powered venture capital operating system** designed to connect startup founders with institutional investors. It uses AI to automate pitch deck evaluations, generate IC-ready investment memos, run grounded data room due diligence Q&A (via RAG), and match startups with VC investment thesis mandates.

### Key Design & Product Directives
1. **Aesthetic & Feel:** Premium, editorial B2B software (resembling Stripe, Linear, Ramp, or Mercury). Dark mode with monospaced accents, uppercase tracking, subtle borders, and zero generic startup clutter.
2. **The Core Filter Rule (CLAUDE.md):**  
   > *"Every feature must answer: 'Does this help a founder raise capital faster, or help an investor make a better decision, faster?' If the honest answer is no, don't build it."*
3. **Value Proposition:** Replaces noisy cold outreach with verified pitch deck signal analysis and precision investment thesis matching.
4. **Contract-First Development:** Shared types in `shared/types/` and contracts in `shared/contracts/api.md` are the single source of truth.

---

## 2. Monorepo Structure & 15 Live Routes

```
Fundify/
├── frontend/                  # Next.js 14 (App Router, TailwindCSS, Lucide Icons)
│   ├── src/app/
│   │   ├── page.tsx                           # Editorial Landing Page
│   │   ├── how-it-works/page.tsx              # Operating Protocol & Sample Audit Showcase
│   │   ├── login/page.tsx                     # Role-Based Sign In (Founder vs Investor)
│   │   ├── founder/page.tsx                   # Founder Studio (Side Navigation, Dashboard, Avatars)
│   │   ├── founder/new/page.tsx               # 4-Step Data Room & File Upload Onboarding
│   │   ├── founder/builder/page.tsx           # Data Room Parameter Editor
│   │   ├── founder/analysis/page.tsx          # AI Pitch Audit, Competitor Matrix & Job Signals
│   │   ├── founder/profile/page.tsx           # Founder Profile & Team Member Management
│   │   ├── network/page.tsx                   # Self-Filtered Institutional Directory (6 Profiles)
│   │   ├── investor/page.tsx                  # Institutional Deal Flow Marketplace
│   │   ├── investor/thesis/page.tsx           # 5-Section Investment Thesis & Mandate Builder
│   │   ├── investor/startup/[id]/page.tsx     # Deal Room (Lazy AI Memo & Grounded RAG Q&A)
│   │   └── messages/page.tsx                  # Socket.io Real-Time Direct Deal Room Chat
│   └── src/lib/api.ts                         # Unified Frontend REST Client
├── backend/                   # Node.js + Express API + Socket.io + Prisma ORM
│   ├── prisma/schema.prisma                   # Database Schema (PostgreSQL + pgvector)
│   ├── src/
│   │   ├── index.ts                           # Express Server & Socket.io Gateway
│   │   ├── routes/                            # Modular REST Controllers (startups, investors, ai, messages)
│   │   ├── services/                          # Business Logic (startupService, aiService, messageService)
│   │   └── fixtures/mockData.ts               # Seed Data & Fallback Fixtures
│   └── dedup_startups.js                      # DB Deduplication Script
├── shared/                    # Shared Types & API Contracts (Single Source of Truth)
│   ├── types/                                 # StartupProfile, InvestorProfile, MatchResult, etc.
│   └── contracts/api.md                       # Standard Response Envelope Specs
├── playwright_investor_journey.js             # Automated Browser Walkthrough (Part 1)
├── playwright_part2.js                        # Automated Browser Walkthrough (Part 2)
├── context.md                                 # THIS FILE — Master Agent Handoff Ledger
└── CLAUDE.md                                  # Architectural Rules & Standards
```

---

## 3. Database Schema & Data Architecture

### Technology: PostgreSQL + `prisma` + `pgvector`
- **pgvector Extension:** Native vector embeddings (`vector(768)`) stored on `Startup` model for natural language semantic deal search using cosine similarity (`1 - (embedding <=> $query)`).

### Core Entities & Key Seeds:
1. **User:**
   - Primary Founder: `id: 'abcd1@gmail.com'`, `email: 'abcd1@gmail.com'`
   - Primary Investor: `id: 'investor-user-1'`, `email: 'investor1@vanguard.vc'`
2. **Startup (`Startup`):**
   - Key Startups: **HyperScale AI** ($540k ARR, Cloud Infra/GenAI), **AetherHealth AI** ($504k ARR, Healthtech AI), **OrbitGrid Zero** ($18k ARR, CleanTech), **QuantumFlow AI** ($28k MRR, Seed).
   - Attributes: `readinessScore` (0-100%), `pitchDeckTextContent`, `teamMembers` (JSON), `documentUrls` (Data room attachments), `embedding`.
3. **Investor (`Investor`):**
   - Primary Profile: **Vanguard Cyber & Health Ventures** (`id: 'investor-1'`).
   - `thesisJson`: Industry array, Stages array, Ticket min/max ($500k–$3M), Max valuation cap ($20M), Min ARR ($10k), Risk appetite.
4. **Messages (`DirectMessage`):**
   - Stored in `backend/data/messages.json` with real-time Socket.io dispatch (`join`, `message`).

---

## 4. Key AI Capabilities & Architecture

All AI logic resides in backend services calling Groq `llama-3.3-70b-versatile` / embeddings with fallback:

1. **AI Investment Readiness Audit (0–100%):**
   - Analyzes startup financials, deck text, and market size across 6 pillars: Founder-Market Fit, Traction, Technical Moat, TAM, Unit Economics, and Material Signals.
2. **Structured IC Investment Memos (`/api/ai/generate-memo`):**
   - Generates an IC-formatted briefing with `STRONG_BUY` signal, Executive Summary, Market Analysis, Revenue Metrics, Risk Matrix, and Partner Questions.
   - **Performance Optimization:** Memos are lazy-loaded on-demand when the user clicks `INSPECT AI MEMO`.
3. **Encrypted Data Room RAG Q&A (`/api/ai/due-diligence`):**
   - Performs RAG search against uploaded data room documents (pitch deck text, financial models). Returns grounded answers + verified citations with match percentages (e.g., *QuantumFlow AI Pitch Deck — 60% match*).
4. **Thesis Matching Engine (`/api/ai/matches`):**
   - Calculates weighted match scores (0–100%) between startup metrics and investor thesis criteria. Displays green `98% Match` badges on marketplace cards.

---

## 5. Walkthrough & Resolved Audit Findings

A complete 16-screen automated investor walkthrough was executed via Playwright (`playwright_investor_journey.js`, `playwright_part2.js`). Screenshots are preserved in `screenshots/`.

### All 6 Identified Gaps/Bugs Resolved:
1. **Lazy AI Memo:** Fixed page load latency spike by lazy-loading memos on button click.
2. **Full Mandate Builder:** Rebuilt `/investor/thesis` into a complete 5-section form (Identity, Target Sectors, Stages/Business Models, Check Limits, Risk Profile & Geography).
3. **Clean Chat Dialogue:** Replaced test messages with professional VC-founder conversations in `messages.json`.
4. **Self-Filtered Network Directory:** Excluded authenticated user from `/network` results and expanded directory to 6 verified profiles.
5. **Database Deduplication:** Purged duplicate startup records in Prisma DB using `backend/dedup_startups.js`.
6. **Role Login Placeholders:** Verified dynamic placeholders (`partner@vc.com` vs `founder@startup.com`) based on role card selection.

---

## 6. How to Run & Verify the System

### Prerequisites
- Node.js v20+
- PostgreSQL database running (configured in `backend/.env`)

### Commands
```bash
# Start Backend Express + Socket.io Server (Port 5000)
npm run dev:backend

# Start Frontend Next.js Dev Server (Port 3000)
npm run dev:frontend

# Build & Verify Production Frontend Compilation (All 15 routes)
npm run build:frontend

# Run DB Deduplication Script
node backend/dedup_startups.js

# Run Automated Playwright Screenshots
node playwright_part2.js
```

---

## 7. Key Environment Variables

### `backend/.env`
```env
PORT=5000
DATABASE_URL="postgresql://postgres:password@localhost:5432/fundify"
GROQ_API_KEY="groq-api-key-here"
CLOUDINARY_CLOUD_NAME="fundify"
CLOUDINARY_API_KEY="a451730e-56aa-4059-92cf-ea04be44c01f"
CLOUDINARY_API_SECRET="secret"
```

### `frontend/.env.local`
```env
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
NEXT_PUBLIC_SOCKET_URL="http://localhost:5000"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="fundify"
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="fundify_preset"
```

---

## 8. Handoff Checklist for Next Agent

- [x] All 15 routes compile cleanly with zero errors (`npm run build:frontend`).
- [x] Both backend (`http://localhost:5000`) and frontend (`http://localhost:3000`) servers are running cleanly.
- [x] Database is deduplicated and pgvector queries are operational.
- [x] API response envelope `{ "success": true, "data": ... }` is strictly enforced.
- [x] Walkthrough screenshots are captured in `screenshots/` and documented in `walkthrough.md`.

You are ready to extend or modify any feature in Fundify. Always maintain contract-first discipline (`shared/contracts/api.md`) and the premium dark editorial aesthetic.
