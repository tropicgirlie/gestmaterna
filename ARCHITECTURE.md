# Materna — Technical Architecture

## Overview

Materna is a Next.js 15 App Router application with server-side rendering, Supabase for data and auth, and a server-side AI orchestration layer. It is designed to be deployed on Vercel with a Supabase cloud backend.

```
Browser (PWA)
    │
    ├── Next.js App (Vercel Edge / Node)
    │       ├── App Router (RSC + client components)
    │       ├── Server Actions / API Routes
    │       └── Middleware (auth guard)
    │
    ├── Supabase (Postgres + Auth + RLS)
    │       ├── tables (cases, risk_flags, source_notes, etc.)
    │       ├── Row Level Security (org-scoped)
    │       └── Supabase Auth (email/password + magic link)
    │
    └── OpenAI API (server-side only)
            ├── GPT-4o-mini — entity extraction
            └── GPT-4o — risk analysis
```

---

## Directory structure

```
src/
├── app/
│   ├── (auth)/              — Unauthenticated routes (login, callback)
│   ├── (app)/               — Authenticated app shell routes
│   │   ├── dashboard/       — Case list
│   │   ├── cases/
│   │   │   ├── new/         — New case submission form
│   │   │   └── [id]/        — Case detail + risk flags
│   │   └── settings/        — Profile, org, PWA, privacy
│   ├── api/
│   │   ├── ai/extract/      — Main AI orchestration endpoint
│   │   └── cases/[id]/
│   │       ├── flags/       — Flag review PATCH
│   │       └── review/      — Clinician review POST
│   ├── layout.tsx            — Root layout (fonts, metadata, PWA)
│   ├── page.tsx              — Landing page
│   └── globals.css           — Design tokens, Tailwind base
│
├── components/
│   ├── ui/                   — Base UI primitives (shadcn/Radix)
│   ├── layout/               — Sidebar, TopBar
│   ├── risk/                 — RiskFlag, RiskPanel, RiskBadge, EvidenceReference
│   ├── review/               — FollowUpChecklist, AuditTrail
│   ├── pwa/                  — InstallPrompt
│   └── common/               — LoadingState, EmptyState
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts         — Browser client (anon key)
│   │   └── server.ts         — Server client (anon + service role)
│   ├── ai/
│   │   ├── client.ts         — OpenAI client singleton
│   │   ├── extract.ts        — Entity extraction orchestration
│   │   ├── analyze.ts        — Risk analysis orchestration
│   │   └── prompts/          — System + user prompt builders
│   ├── schemas/
│   │   ├── extraction.ts     — Zod schemas for AI extraction output
│   │   └── risk.ts           — Zod schemas for risk analysis output
│   └── utils.ts              — Shared utilities, formatters, colour maps
│
├── types/
│   └── database.ts           — TypeScript interfaces for all DB tables
│
└── middleware.ts              — Supabase SSR auth guard
```

---

## Auth flow

1. User visits `/login`
2. Signs in via Supabase Auth (email/password or magic link)
3. Supabase sets a session cookie
4. Next.js middleware reads the cookie on every protected route
5. If no valid session → redirect to `/login?next=<path>`
6. Server components fetch data using the session-authenticated Supabase client

The `SUPABASE_SERVICE_ROLE_KEY` is used **only** in server-side API routes for AI-triggered writes (flag inserts, entity inserts). It is never available to the browser.

---

## AI orchestration

All AI calls happen server-side via `/api/ai/extract`. The flow:

```
POST /api/ai/extract
  ├── Auth check (Supabase session)
  ├── Org membership check
  ├── Create case + source_note (Postgres)
  │
  ├── extractEntities() ← GPT-4o-mini
  │   ├── EXTRACTION_SYSTEM_PROMPT
  │   ├── Clinical note text
  │   ├── response_format: json_object
  │   └── Validated via ClinicalSummarySchema (Zod)
  │
  ├── Insert extracted_entities, vitals, labs, meds
  │
  ├── analyzeRisk() ← GPT-4o
  │   ├── RISK_ANALYSIS_SYSTEM_PROMPT
  │   ├── Extracted summary + structured data
  │   ├── response_format: json_object
  │   └── Validated via RiskAnalysisOutputSchema (Zod)
  │
  ├── Insert risk_flags
  ├── Update case priority + flag counts
  └── Write audit events
```

**Validation contract:** Every LLM response is passed through a Zod schema. If validation fails, the error is logged, the note is marked `extraction_status: failed`, and the case is still created for manual review. Raw LLM text never enters the database without schema validation.

---

## Database design principles

- **Privacy-aware naming:** The `cases` table uses `reference_code` not patient names
- **Org scoping:** Every table has `organization_id`; all queries are filtered through RLS
- **Immutable audit log:** `audit_events` has no update/delete policies
- **Separation of AI output and clinical review:** `risk_flags.review_status` tracks the clinician's position separately from the AI-generated flag
- **Service role isolation:** Only server-side code (API routes) uses the service role key

---

## Security boundaries

| Boundary | Enforcement |
|---|---|
| Auth | Supabase Auth + middleware redirect |
| Data access | Row Level Security (all tables) |
| AI calls | Server-side only (`OPENAI_API_KEY` is server env) |
| Service role | Server-side API routes only (`SUPABASE_SERVICE_ROLE_KEY` never in browser bundle) |
| Security headers | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` via `next.config.ts` |

---

## Deployment

Recommended: Vercel + Supabase Cloud

```bash
# Vercel CLI deploy
vercel --prod

# Environment variables (set in Vercel dashboard or via CLI)
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add OPENAI_API_KEY
```

---

## PWA architecture

- `public/manifest.webmanifest` — App manifest
- `public/sw.js` — Service worker (cache-first for static assets, network-first for app routes, offline fallback)
- `src/components/pwa/InstallPrompt.tsx` — Browser install prompt handler
- Service worker registered in `InstallPrompt.tsx` `useEffect`

**Caching strategy:**
- `_next/static/` → cache-first (versioned hashes)
- App routes (`/dashboard`, `/cases`, etc.) → network-first (clinical data must be live)
- API routes → network-only
- Offline fallback → `/offline.html`
