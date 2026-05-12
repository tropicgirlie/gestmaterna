-- ─────────────────────────────────────────────────────────────
-- Materna — initial schema
-- Migration: 001_initial_schema.sql
-- ─────────────────────────────────────────────────────────────

-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for text search

-- ─────────────────────────────────────────────────────────────
-- ORGANIZATIONS
-- ─────────────────────────────────────────────────────────────
create table organizations (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  plan        text not null default 'trial' check (plan in ('trial', 'clinical', 'enterprise')),
  settings    jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- MEMBERSHIPS (users <-> organizations)
-- ─────────────────────────────────────────────────────────────
create table memberships (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  role            text not null default 'clinician' check (role in ('admin', 'clinician', 'readonly')),
  invited_by      uuid references auth.users(id),
  joined_at       timestamptz,
  created_at      timestamptz not null default now(),
  unique(user_id, organization_id)
);

-- ─────────────────────────────────────────────────────────────
-- USER PROFILES (extends auth.users)
-- ─────────────────────────────────────────────────────────────
create table profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  display_name    text,
  title           text, -- e.g. "OB/GYN", "CNM", "MFM"
  license_number  text,
  avatar_url      text,
  preferences     jsonb not null default '{}',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- CASES
-- Privacy-aware naming: "case" not "patient record".
-- No direct PII in this table — identifiers only.
-- ─────────────────────────────────────────────────────────────
create table cases (
  id              uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  created_by      uuid not null references auth.users(id),
  assigned_to     uuid references auth.users(id),

  -- Pseudonymous reference — no name stored here
  reference_code  text not null, -- e.g. "CASE-2025-0042"

  -- Postpartum / pregnancy stage
  stage           text not null check (stage in (
    'antepartum', 'intrapartum', 'postpartum_early', 'postpartum_late', 'other'
  )),
  gestational_age_weeks   int,         -- at time of admission/encounter
  days_postpartum         int,         -- if postpartum stage
  delivery_mode           text check (delivery_mode in ('vaginal', 'cesarean', 'unknown')),

  -- Case status
  status          text not null default 'open' check (status in (
    'open', 'reviewed', 'escalated', 'closed', 'archived'
  )),
  priority        text not null default 'routine' check (priority in (
    'routine', 'elevated', 'urgent', 'critical'
  )),

  -- Aggregate flag summary (denormalized for quick list queries)
  flag_count_critical   int not null default 0,
  flag_count_high       int not null default 0,
  flag_count_moderate   int not null default 0,

  notes           text, -- free-form internal notes (not clinical notes)
  metadata        jsonb not null default '{}',

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- ENCOUNTERS (individual clinical interactions)
-- ─────────────────────────────────────────────────────────────
create table encounters (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  organization_id uuid not null references organizations(id),
  encounter_type  text not null default 'inpatient' check (encounter_type in (
    'inpatient', 'outpatient', 'ed', 'telehealth', 'discharge', 'readmission'
  )),
  encounter_date  date not null,
  discharge_date  date,
  location        text, -- ward/unit name — not a physical address
  provider_notes  text, -- clinician's free-text summary
  created_by      uuid not null references auth.users(id),
  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- SOURCE NOTES (raw clinical notes submitted for review)
-- ─────────────────────────────────────────────────────────────
create table source_notes (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  encounter_id    uuid references encounters(id),
  organization_id uuid not null references organizations(id),
  submitted_by    uuid not null references auth.users(id),

  note_type       text not null default 'progress' check (note_type in (
    'admission', 'progress', 'discharge_summary', 'nursing', 'consultation', 'procedure', 'other'
  )),
  raw_text        text not null,
  word_count      int generated always as (
    array_length(string_to_array(trim(raw_text), ' '), 1)
  ) stored,

  -- Extraction status
  extraction_status text not null default 'pending' check (extraction_status in (
    'pending', 'processing', 'complete', 'failed', 'skipped'
  )),
  extraction_error  text,
  extracted_at      timestamptz,

  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- STRUCTURED INPUTS (vitals, labs, medications submitted with the case)
-- ─────────────────────────────────────────────────────────────
create table vital_signs (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  encounter_id    uuid references encounters(id),
  organization_id uuid not null references organizations(id),
  recorded_at     timestamptz not null,
  recorded_by     uuid references auth.users(id),

  systolic_bp     int,
  diastolic_bp    int,
  heart_rate      int,
  respiratory_rate int,
  temperature_c   numeric(4,1),
  spo2_percent    int,
  weight_kg       numeric(5,1),
  urine_output_ml int,   -- per hour or per shift — see notes

  notes           text,
  created_at      timestamptz not null default now()
);

create table lab_results (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  encounter_id    uuid references encounters(id),
  organization_id uuid not null references organizations(id),
  collected_at    timestamptz not null,
  resulted_at     timestamptz,
  ordered_by      uuid references auth.users(id),

  test_name       text not null,
  test_code       text, -- LOINC or local code
  result_value    text not null,
  result_numeric  numeric,
  units           text,
  reference_range text,
  is_abnormal     boolean,
  is_critical     boolean not null default false,

  notes           text,
  created_at      timestamptz not null default now()
);

create table medications (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  encounter_id    uuid references encounters(id),
  organization_id uuid not null references organizations(id),

  drug_name       text not null,
  generic_name    text,
  dose            text,
  route           text, -- PO, IV, IM, etc.
  frequency       text,
  indication      text,
  prescribing_context text, -- "discharge", "inpatient", "outpatient"

  -- Postpartum/breastfeeding safety flags (from data entry, not AI)
  is_breastfeeding_flag boolean not null default false,
  breastfeeding_safety_level text check (breastfeeding_safety_level in (
    'safe', 'use_with_caution', 'avoid', 'contraindicated', 'insufficient_data'
  )),

  started_at      date,
  discontinued_at date,
  notes           text,
  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- EXTRACTED ENTITIES (AI-structured output from notes)
-- ─────────────────────────────────────────────────────────────
create table extracted_entities (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  source_note_id  uuid not null references source_notes(id) on delete cascade,
  organization_id uuid not null references organizations(id),

  entity_type     text not null, -- symptom, lab_value, vital, medication, history, procedure, etc.
  entity_text     text not null, -- extracted span
  normalized_value text,         -- standardized form
  source_sentence text,          -- sentence where found
  source_offset   int,           -- char offset in raw_text (approximate)
  confidence      numeric(3,2) check (confidence >= 0 and confidence <= 1),

  ai_model        text,
  ai_run_id       text, -- trace/run identifier for reproducibility

  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- RISK FLAGS (AI-generated, clinician-reviewable)
-- ─────────────────────────────────────────────────────────────
create table risk_flags (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  source_note_id  uuid references source_notes(id),
  organization_id uuid not null references organizations(id),

  -- Risk classification
  risk_type       text not null, -- from the constrained taxonomy
  severity        text not null check (severity in ('critical', 'high', 'moderate', 'low', 'info')),
  title           text not null,
  description     text not null,

  -- Evidence references
  evidence_sources jsonb not null default '[]',
  -- Example: [{"type":"vital","text":"BP 158/99 mmHg","label":"Systolic > 150"},
  --           {"type":"note_excerpt","text":"reports severe headache"}]

  suggested_actions jsonb not null default '[]',
  -- Example: ["Recheck BP in 1 hour", "Consider magnesium sulfate per protocol"]

  -- AI metadata
  confidence      numeric(3,2) check (confidence >= 0 and confidence <= 1),
  ai_model        text,
  ai_run_id       text,
  ai_reasoning    text, -- brief model explanation (not shown to clinician verbatim)

  -- Clinician review status
  review_status   text not null default 'unreviewed' check (review_status in (
    'unreviewed', 'confirmed', 'dismissed', 'needs_more_info'
  )),
  reviewed_by     uuid references auth.users(id),
  reviewed_at     timestamptz,
  review_note     text,

  -- Lifecycle
  is_active       boolean not null default true,
  superseded_by   uuid references risk_flags(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- FOLLOW-UP TASKS
-- ─────────────────────────────────────────────────────────────
create table follow_up_tasks (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  risk_flag_id    uuid references risk_flags(id),
  organization_id uuid not null references organizations(id),

  task_type       text not null default 'review' check (task_type in (
    'lab_recheck', 'vital_recheck', 'follow_up_appointment',
    'medication_review', 'specialist_referral', 'patient_education', 'review', 'other'
  )),
  title           text not null,
  description     text,
  due_date        date,
  urgency         text not null default 'routine' check (urgency in (
    'routine', 'within_24h', 'within_48h', 'within_1_week', 'before_discharge'
  )),

  assigned_to     uuid references auth.users(id),
  completed_by    uuid references auth.users(id),
  completed_at    timestamptz,
  status          text not null default 'pending' check (status in (
    'pending', 'in_progress', 'completed', 'deferred', 'not_applicable'
  )),

  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- CLINICIAN REVIEWS (formal review records)
-- ─────────────────────────────────────────────────────────────
create table clinician_reviews (
  id              uuid primary key default uuid_generate_v4(),
  case_id         uuid not null references cases(id) on delete cascade,
  organization_id uuid not null references organizations(id),
  reviewed_by     uuid not null references auth.users(id),

  review_type     text not null default 'ai_output_review' check (review_type in (
    'ai_output_review', 'case_closure', 'escalation_review', 'routine'
  )),
  overall_assessment text not null check (overall_assessment in (
    'concur', 'partial_concur', 'disagree', 'insufficient_data'
  )),
  clinical_notes  text,
  -- Formal acknowledgment that this is decision support only
  disclaimer_acknowledged boolean not null default false,

  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- AUDIT EVENTS (immutable event log)
-- ─────────────────────────────────────────────────────────────
create table audit_events (
  id              uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id),
  user_id         uuid references auth.users(id),
  case_id         uuid references cases(id),

  event_type      text not null, -- e.g. "case.created", "flag.reviewed", "note.submitted"
  actor_role      text,
  resource_type   text,
  resource_id     uuid,
  payload         jsonb not null default '{}', -- sanitized event data, no PII

  ip_address      inet,  -- for access logging; pseudonymize in production
  user_agent      text,
  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────────────────────────
create index idx_cases_org_status       on cases(organization_id, status, created_at desc);
create index idx_cases_priority         on cases(organization_id, priority);
create index idx_cases_stage            on cases(organization_id, stage);
create index idx_risk_flags_case        on risk_flags(case_id, severity, review_status);
create index idx_risk_flags_unreviewed  on risk_flags(organization_id, review_status) where review_status = 'unreviewed';
create index idx_source_notes_case      on source_notes(case_id, created_at desc);
create index idx_vitals_case            on vital_signs(case_id, recorded_at desc);
create index idx_labs_case              on lab_results(case_id, collected_at desc);
create index idx_medications_case       on medications(case_id);
create index idx_follow_up_case         on follow_up_tasks(case_id, status);
create index idx_audit_events_case      on audit_events(case_id, created_at desc);
create index idx_audit_events_user      on audit_events(user_id, created_at desc);
create index idx_memberships_user       on memberships(user_id);

-- Full-text search on notes
create index idx_source_notes_fts on source_notes using gin(to_tsvector('english', raw_text));

-- ─────────────────────────────────────────────────────────────
-- UPDATED_AT TRIGGERS
-- ─────────────────────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on organizations
  for each row execute function update_updated_at();
create trigger set_updated_at before update on cases
  for each row execute function update_updated_at();
create trigger set_updated_at before update on profiles
  for each row execute function update_updated_at();
create trigger set_updated_at before update on risk_flags
  for each row execute function update_updated_at();
create trigger set_updated_at before update on follow_up_tasks
  for each row execute function update_updated_at();

-- Auto-create profile on auth.user creation
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
