// ─────────────────────────────────────────────────────────────
// Materna database types
// Mirrors the Supabase schema — keep in sync with migrations.
// ─────────────────────────────────────────────────────────────

export type OrgPlan = "trial" | "clinical" | "enterprise";
export type MemberRole = "admin" | "clinician" | "readonly";
export type CaseStage =
  | "antepartum"
  | "intrapartum"
  | "postpartum_early"
  | "postpartum_late"
  | "other";
export type CaseStatus = "open" | "reviewed" | "escalated" | "closed" | "archived";
export type CasePriority = "routine" | "elevated" | "urgent" | "critical";
export type DeliveryMode = "vaginal" | "cesarean" | "unknown";
export type FlagSeverity = "critical" | "high" | "moderate" | "low" | "info";
export type FlagReviewStatus = "unreviewed" | "confirmed" | "dismissed" | "needs_more_info";
export type ExtractionStatus = "pending" | "processing" | "complete" | "failed" | "skipped";
export type NoteType =
  | "admission"
  | "progress"
  | "discharge_summary"
  | "nursing"
  | "consultation"
  | "procedure"
  | "other";
export type EncounterType =
  | "inpatient"
  | "outpatient"
  | "ed"
  | "telehealth"
  | "discharge"
  | "readmission";
export type TaskType =
  | "lab_recheck"
  | "vital_recheck"
  | "follow_up_appointment"
  | "medication_review"
  | "specialist_referral"
  | "patient_education"
  | "review"
  | "other";
export type TaskUrgency =
  | "routine"
  | "within_24h"
  | "within_48h"
  | "within_1_week"
  | "before_discharge";
export type TaskStatus = "pending" | "in_progress" | "completed" | "deferred" | "not_applicable";
export type BreastfeedingSafety =
  | "safe"
  | "use_with_caution"
  | "avoid"
  | "contraindicated"
  | "insufficient_data";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: OrgPlan;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  organization_id: string;
  role: MemberRole;
  invited_by: string | null;
  joined_at: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  display_name: string | null;
  title: string | null;
  license_number: string | null;
  avatar_url: string | null;
  preferences: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Case {
  id: string;
  organization_id: string;
  created_by: string;
  assigned_to: string | null;
  reference_code: string;
  stage: CaseStage;
  gestational_age_weeks: number | null;
  days_postpartum: number | null;
  delivery_mode: DeliveryMode | null;
  status: CaseStatus;
  priority: CasePriority;
  flag_count_critical: number;
  flag_count_high: number;
  flag_count_moderate: number;
  notes: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Encounter {
  id: string;
  case_id: string;
  organization_id: string;
  encounter_type: EncounterType;
  encounter_date: string;
  discharge_date: string | null;
  location: string | null;
  provider_notes: string | null;
  created_by: string;
  created_at: string;
}

export interface SourceNote {
  id: string;
  case_id: string;
  encounter_id: string | null;
  organization_id: string;
  submitted_by: string;
  note_type: NoteType;
  raw_text: string;
  word_count: number | null;
  extraction_status: ExtractionStatus;
  extraction_error: string | null;
  extracted_at: string | null;
  created_at: string;
}

export interface VitalSigns {
  id: string;
  case_id: string;
  encounter_id: string | null;
  organization_id: string;
  recorded_at: string;
  recorded_by: string | null;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  heart_rate: number | null;
  respiratory_rate: number | null;
  temperature_c: number | null;
  spo2_percent: number | null;
  weight_kg: number | null;
  urine_output_ml: number | null;
  notes: string | null;
  created_at: string;
}

export interface LabResult {
  id: string;
  case_id: string;
  encounter_id: string | null;
  organization_id: string;
  collected_at: string;
  resulted_at: string | null;
  ordered_by: string | null;
  test_name: string;
  test_code: string | null;
  result_value: string;
  result_numeric: number | null;
  units: string | null;
  reference_range: string | null;
  is_abnormal: boolean | null;
  is_critical: boolean;
  notes: string | null;
  created_at: string;
}

export interface Medication {
  id: string;
  case_id: string;
  encounter_id: string | null;
  organization_id: string;
  drug_name: string;
  generic_name: string | null;
  dose: string | null;
  route: string | null;
  frequency: string | null;
  indication: string | null;
  prescribing_context: string | null;
  is_breastfeeding_flag: boolean;
  breastfeeding_safety_level: BreastfeedingSafety | null;
  started_at: string | null;
  discontinued_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface EvidenceSource {
  type: "vital" | "lab" | "medication" | "note_excerpt" | "history";
  label: string;
  text: string;
}

export interface SuggestedAction {
  action: string;
  urgency: "urgent" | "elevated" | "routine";
}

export interface RiskFlag {
  id: string;
  case_id: string;
  source_note_id: string | null;
  organization_id: string;
  risk_type: string;
  severity: FlagSeverity;
  title: string;
  description: string;
  evidence_sources: EvidenceSource[];
  suggested_actions: SuggestedAction[];
  confidence: number | null;
  ai_model: string | null;
  ai_run_id: string | null;
  ai_reasoning: string | null;
  review_status: FlagReviewStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  is_active: boolean;
  superseded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface FollowUpTask {
  id: string;
  case_id: string;
  risk_flag_id: string | null;
  organization_id: string;
  task_type: TaskType;
  title: string;
  description: string | null;
  due_date: string | null;
  urgency: TaskUrgency;
  assigned_to: string | null;
  completed_by: string | null;
  completed_at: string | null;
  status: TaskStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClinicianReview {
  id: string;
  case_id: string;
  organization_id: string;
  reviewed_by: string;
  review_type: string;
  overall_assessment: "concur" | "partial_concur" | "disagree" | "insufficient_data";
  clinical_notes: string | null;
  disclaimer_acknowledged: boolean;
  created_at: string;
}

export interface AuditEvent {
  id: string;
  organization_id: string | null;
  user_id: string | null;
  case_id: string | null;
  event_type: string;
  actor_role: string | null;
  resource_type: string | null;
  resource_id: string | null;
  payload: Record<string, unknown>;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

// Enriched case with joined data
export interface CaseWithFlags extends Case {
  risk_flags?: RiskFlag[];
  source_notes?: SourceNote[];
  follow_up_tasks?: FollowUpTask[];
  vitals?: VitalSigns[];
  labs?: LabResult[];
  medications?: Medication[];
}
