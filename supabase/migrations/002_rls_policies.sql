-- ─────────────────────────────────────────────────────────────
-- Materna — Row Level Security policies
-- Migration: 002_rls_policies.sql
--
-- All data is scoped to the user's organization.
-- Service role key is used only server-side.
-- ─────────────────────────────────────────────────────────────

-- Enable RLS on all tables
alter table organizations       enable row level security;
alter table memberships         enable row level security;
alter table profiles            enable row level security;
alter table cases               enable row level security;
alter table encounters          enable row level security;
alter table source_notes        enable row level security;
alter table vital_signs         enable row level security;
alter table lab_results         enable row level security;
alter table medications         enable row level security;
alter table extracted_entities  enable row level security;
alter table risk_flags          enable row level security;
alter table follow_up_tasks     enable row level security;
alter table clinician_reviews   enable row level security;
alter table audit_events        enable row level security;

-- ─────────────────────────────────────────────────────────────
-- Helper: check if current user is a member of an organization
-- ─────────────────────────────────────────────────────────────
create or replace function is_member_of(org_id uuid)
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from memberships
    where user_id = auth.uid()
      and organization_id = org_id
  );
$$;

create or replace function is_admin_of(org_id uuid)
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from memberships
    where user_id = auth.uid()
      and organization_id = org_id
      and role = 'admin'
  );
$$;

-- ─────────────────────────────────────────────────────────────
-- ORGANIZATIONS
-- ─────────────────────────────────────────────────────────────
create policy "org_select" on organizations
  for select using (is_member_of(id));

create policy "org_update_admin" on organizations
  for update using (is_admin_of(id));

-- ─────────────────────────────────────────────────────────────
-- MEMBERSHIPS
-- ─────────────────────────────────────────────────────────────
create policy "membership_select" on memberships
  for select using (
    user_id = auth.uid()
    or is_member_of(organization_id)
  );

create policy "membership_insert_admin" on memberships
  for insert with check (is_admin_of(organization_id));

create policy "membership_delete_admin" on memberships
  for delete using (is_admin_of(organization_id));

-- ─────────────────────────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────────────────────────
create policy "profile_select_own" on profiles
  for select using (id = auth.uid());

create policy "profile_update_own" on profiles
  for update using (id = auth.uid());

create policy "profile_insert_own" on profiles
  for insert with check (id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- CASES
-- ─────────────────────────────────────────────────────────────
create policy "case_select" on cases
  for select using (is_member_of(organization_id));

create policy "case_insert" on cases
  for insert with check (
    is_member_of(organization_id)
    and created_by = auth.uid()
  );

create policy "case_update" on cases
  for update using (is_member_of(organization_id));

-- ─────────────────────────────────────────────────────────────
-- ENCOUNTERS
-- ─────────────────────────────────────────────────────────────
create policy "encounter_select" on encounters
  for select using (is_member_of(organization_id));

create policy "encounter_insert" on encounters
  for insert with check (
    is_member_of(organization_id)
    and created_by = auth.uid()
  );

-- ─────────────────────────────────────────────────────────────
-- SOURCE NOTES
-- ─────────────────────────────────────────────────────────────
create policy "note_select" on source_notes
  for select using (is_member_of(organization_id));

create policy "note_insert" on source_notes
  for insert with check (
    is_member_of(organization_id)
    and submitted_by = auth.uid()
  );

-- ─────────────────────────────────────────────────────────────
-- VITALS / LABS / MEDICATIONS
-- ─────────────────────────────────────────────────────────────
create policy "vital_select" on vital_signs
  for select using (is_member_of(organization_id));
create policy "vital_insert" on vital_signs
  for insert with check (is_member_of(organization_id));

create policy "lab_select" on lab_results
  for select using (is_member_of(organization_id));
create policy "lab_insert" on lab_results
  for insert with check (is_member_of(organization_id));

create policy "med_select" on medications
  for select using (is_member_of(organization_id));
create policy "med_insert" on medications
  for insert with check (is_member_of(organization_id));

-- ─────────────────────────────────────────────────────────────
-- EXTRACTED ENTITIES
-- ─────────────────────────────────────────────────────────────
create policy "entity_select" on extracted_entities
  for select using (is_member_of(organization_id));

-- Entities are inserted by server-side AI only (service role)
-- No direct client insert policy — server uses service role key

-- ─────────────────────────────────────────────────────────────
-- RISK FLAGS
-- ─────────────────────────────────────────────────────────────
create policy "flag_select" on risk_flags
  for select using (is_member_of(organization_id));

-- AI inserts via service role; clinicians can update review_status
create policy "flag_update_review" on risk_flags
  for update using (
    is_member_of(organization_id)
    and reviewed_by = auth.uid()
  );

-- ─────────────────────────────────────────────────────────────
-- FOLLOW-UP TASKS
-- ─────────────────────────────────────────────────────────────
create policy "task_select" on follow_up_tasks
  for select using (is_member_of(organization_id));
create policy "task_insert" on follow_up_tasks
  for insert with check (is_member_of(organization_id));
create policy "task_update" on follow_up_tasks
  for update using (is_member_of(organization_id));

-- ─────────────────────────────────────────────────────────────
-- CLINICIAN REVIEWS
-- ─────────────────────────────────────────────────────────────
create policy "review_select" on clinician_reviews
  for select using (is_member_of(organization_id));
create policy "review_insert" on clinician_reviews
  for insert with check (
    is_member_of(organization_id)
    and reviewed_by = auth.uid()
  );

-- ─────────────────────────────────────────────────────────────
-- AUDIT EVENTS (append-only for org members)
-- ─────────────────────────────────────────────────────────────
create policy "audit_select" on audit_events
  for select using (
    organization_id is null
    or is_member_of(organization_id)
  );
create policy "audit_insert" on audit_events
  for insert with check (
    user_id = auth.uid()
    and (organization_id is null or is_member_of(organization_id))
  );
-- No update/delete on audit events — immutable log
