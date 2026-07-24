# Fundify API Contract Specification

Every API endpoint adheres to the standard JSON response envelope:

```json
// Success Response
{
  "success": true,
  "data": { ... }
}

// Error Response
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error description",
    "details": { ... }
  }
}
```

---

## 1. Startup Endpoints (`/api/startups`)

- `POST /api/startups`: Create a new startup profile (Draft)
- `GET /api/startups`: List published startups (Paginated, supports `stage`, `industry`, `maxValuation`, `minRevenue`, `search`)
- `GET /api/startups/mine`: Get current authenticated founder's startup profile
- `GET /api/startups/:id`: Get detailed startup profile by ID
- `PUT /api/startups/:id`: Update startup profile
- `POST /api/startups/:id/publish`: Toggle startup published status (requires readiness score > 50)
- `POST /api/startups/:id/analyze`: Run AI Startup Readiness Analysis

---

## 2. Investor Endpoints (`/api/investors`)

- `POST /api/investors`: Create/update investor profile & thesis
- `GET /api/investors/me`: Get current authenticated investor profile
- `GET /api/investors/:id`: Get public investor profile
- `GET /api/investors/matches`: Get AI-ranked investor matches for a founder's startup
- `POST /api/investors/watchlist/:startupId`: Toggle startup on investor's watchlist
- `GET /api/investors/watchlist`: Get investor's saved watchlist

---

## 3. AI Endpoints (`/api/ai`)

- `POST /api/ai/analyze-startup`: Generate `StartupAnalysis` (Readiness score, strengths, risks, missing elements)
- `POST /api/ai/generate-memo`: Generate `InvestmentMemo` for a specific startup & investor pair
- `POST /api/ai/due-diligence`: Ask custom Due Diligence question against startup data room
- `GET /api/ai/matches/:startupId`: Calculate weighted match scores for startup against active investor theses

---

## 4. Messaging Endpoints (`/api/messages`)

- `GET /api/messages/conversations`: Get all active message threads for current user
- `GET /api/messages/thread/:recipientId`: Get chat thread with specific user
- `POST /api/messages/send`: Send direct message to user
