# Materna Clinical

**Maternal risk review — clinical decision support for postpartum care.**

A clinician-facing chart-review copilot that extracts risk signals from clinical notes and structured data, surfacing explainable flags for qualified clinical review.

Sister product of [FemHealth.science](https://femhealth.science).

---

## What it is

Materna accepts clinical notes and structured data (blood pressure, labs, medications, symptoms) and returns:

- Explainable risk flags with source evidence
- Medication cautions in postpartum/breastfeeding context
- Missing follow-up checks
- Suggested clinician review actions

**This is not a diagnostic tool.** All AI output requires review by a qualified clinician. Materna supports clinical workflow; it does not replace clinical judgment.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| UI | Tailwind CSS v3 + shadcn/ui + Radix UI |
| Animation | Framer Motion |
| Auth + DB | Supabase (Postgres + Row Level Security) |
| AI | OpenAI API (GPT-4o / GPT-4o-mini via OpenAI-compatible interface) |
| Validation | Zod |
| PWA | Web App Manifest + Service Worker |

---

## Running locally

### 1. Clone and install

```bash
git clone <repo>
cd pregcaredetec
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values (see [Environment variables](#environment-variables) below).

### 3. Set up Supabase

Option A — Supabase Cloud:
1. Create a project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key into `.env.local`
3. Run migrations (see [Migrations](#migrations))

Option B — Local Supabase:
```bash
npx supabase start
# Copy the local URL and keys printed to .env.local
```

### 4. Run migrations

```bash
# Using Supabase CLI
npx supabase db push

# Or manually in Supabase SQL editor, run in order:
# supabase/migrations/001_initial_schema.sql
# supabase/migrations/002_rls_policies.sql
# supabase/migrations/003_seed_data.sql   ← demo data only
```

### 5. Create a demo user

In Supabase Dashboard → Authentication → Users, create a user with any email/password.

Then in the SQL editor, insert a membership for that user:

```sql
insert into memberships (user_id, organization_id, role, joined_at)
values (
  '<your-user-uuid>',
  '00000000-0000-0000-0000-000000000001',  -- demo org from seed
  'admin',
  now()
);
```

### 6. Start the dev server

```bash
npm run dev
```

Visit `http://localhost:3000`

---

## Environment variables

| Variable | Description | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | ✓ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key | ✓ |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (server-side only) | ✓ |
| `OPENAI_API_KEY` | OpenAI API key | ✓ |
| `OPENAI_MODEL` | Model for risk analysis (default: `gpt-4o`) | |
| `OPENAI_EXTRACTION_MODEL` | Model for extraction (default: `gpt-4o-mini`) | |
| `OPENAI_BASE_URL` | Override base URL for OpenAI-compatible APIs | |
| `NEXT_PUBLIC_APP_URL` | App public URL | |
| `NEXT_PUBLIC_DEMO_MODE` | Enables demo mode messaging | |

**Security:** `SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` are server-only. They are never exposed to the browser. Keep them out of version control.

---

## Migrations

Migrations live in `supabase/migrations/`. Run them in order:

```
001_initial_schema.sql   — Tables, indexes, triggers
002_rls_policies.sql     — Row Level Security policies
003_seed_data.sql        — Demo seed data (dev only)
```

---

## PWA

Materna is a Progressive Web App. Setup is automatic — the service worker registers on first load.

**What's cached:**
- Static app shell assets (`_next/static/`)
- Offline fallback page (`/offline.html`)

**What is NOT cached:**
- Clinical data routes (`/api/`, `/dashboard`, `/cases`)
- AI analysis endpoints

Clinical data always requires a live network connection.

**Install:**

- **Chrome/Edge desktop:** Click the ⊕ icon in the address bar
- **Safari iOS:** Share → Add to Home Screen
- **Chrome Android:** Menu → Install app

Icons are in `public/icons/`. Generate real PNG icons from the SVG source:
```bash
npm install -D sharp
node scripts/generate-icons.js
```

---

## AI extraction flow

```
[Clinician submits note + structured data]
          ↓
POST /api/ai/extract
          ↓
  1. Create case + source_note in Supabase
          ↓
  2. extractEntities() → GPT-4o-mini
     [EXTRACTION_SYSTEM_PROMPT + note text]
     → Validated via Zod ClinicalSummarySchema
     → Insert extracted_entities rows
          ↓
  3. Insert structured vitals/labs/meds from form
          ↓
  4. analyzeRisk() → GPT-4o
     [RISK_ANALYSIS_SYSTEM_PROMPT + extracted summary + structured data]
     → Validated via Zod RiskAnalysisOutputSchema
     → Insert risk_flags rows
          ↓
  5. Update case priority and flag counts
          ↓
  6. Redirect to /cases/[id]
```

**Validation:** Every AI response is parsed through Zod schemas before any database write or UI render. Raw LLM prose never directly controls application state.

**Prompts** are in `src/lib/ai/prompts/`. They are versioned in code, not configurable at runtime.

---

## Known limitations

- No real-time collaboration (single-user case ownership per session)
- AI confidence scores are illustrative; the model's self-reported confidence should be treated conservatively
- Extraction quality depends on note clarity and completeness
- No FHIR or HL7 integration in current MVP
- Icons are SVG-only until `scripts/generate-icons.js` is run with `sharp` installed
- No email notifications for flag escalation yet

---

## Future roadmap

- FHIR R4 patient/observation import
- Real-time multi-clinician collaboration
- Audit export (PDF, CSV) for governance review
- EHR plugin / embed mode
- Postpartum discharge letter pre-fill
- Expanded antepartum and intrapartum coverage
- Validated severity thresholds with clinical advisory input
- Role-based feature flags per organisation plan
