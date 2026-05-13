// ─────────────────────────────────────────────────────────────
// Materna demo data - hardcoded from seed migration
// ALL data is fictional. For demonstration purposes only.
// ─────────────────────────────────────────────────────────────

import type {
  Case, RiskFlag, FollowUpTask, SourceNote,
  VitalSigns, LabResult, Medication, AuditEvent,
} from "@/types/database";

export const DEMO_ORG = {
  id: "demo-org",
  name: "Riverdale Women's Health Center",
  slug: "riverdale-womens-health",
  plan: "clinical" as const,
  settings: {},
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

// ── Case 1: Postpartum hypertension / possible preeclampsia ───────────────
export const DEMO_CASE_1: Case = {
  id: "demo-case-1",
  organization_id: "demo-org",
  created_by: "demo-user",
  assigned_to: null,
  reference_code: "CASE-2025-0041",
  stage: "postpartum_early",
  gestational_age_weeks: 38,
  days_postpartum: 5,
  delivery_mode: "cesarean",
  status: "open",
  priority: "urgent",
  flag_count_critical: 0,
  flag_count_high: 2,
  flag_count_moderate: 1,
  notes: null,
  metadata: {},
  created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
  updated_at: new Date(Date.now() - 2 * 3600000).toISOString(),
};

export const DEMO_NOTE_1: SourceNote = {
  id: "demo-note-1",
  case_id: "demo-case-1",
  encounter_id: null,
  organization_id: "demo-org",
  submitted_by: "demo-user",
  note_type: "progress",
  raw_text: `POD5 post-LTCS. Patient is a 32-year-old G2P2 who underwent repeat low transverse cesarean section at 38+2 weeks for failed TOLAC. Current visit: patient reports worsening headache rated 7/10, predominantly frontal. She also notes blurred vision intermittently over the past 12 hours and 2+ pitting edema bilateral lower extremities. BP this morning: 158/102 mmHg. Repeat BP 1 hour later: 155/99 mmHg. She received labetalol 200mg PO this morning. Urine output over past 8 hours: 320 mL. Protein on urine dipstick: 2+. No fever. Incision site clean and dry. Lochia normal. Breastfeeding with some difficulty, no mastitis signs noted. Current medications: labetalol 200mg PO BID (started POD3), ibuprofen 600mg q6h, oxycodone 5mg PRN, prenatal vitamins, docusate sodium. Labs pending: CBC, CMP, LFTs, uric acid.`,
  word_count: 152,
  extraction_status: "complete",
  extraction_error: null,
  extracted_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
};

export const DEMO_VITALS_1: VitalSigns[] = [
  {
    id: "demo-vital-1a",
    case_id: "demo-case-1",
    encounter_id: null,
    organization_id: "demo-org",
    recorded_at: new Date(Date.now() - 3 * 3600000).toISOString(),
    recorded_by: null,
    systolic_bp: 158,
    diastolic_bp: 102,
    heart_rate: 84,
    respiratory_rate: null,
    temperature_c: 37.1,
    spo2_percent: 98,
    weight_kg: null,
    urine_output_ml: null,
    notes: "Pre-medication BP",
    created_at: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
  {
    id: "demo-vital-1b",
    case_id: "demo-case-1",
    encounter_id: null,
    organization_id: "demo-org",
    recorded_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    recorded_by: null,
    systolic_bp: 155,
    diastolic_bp: 99,
    heart_rate: 82,
    respiratory_rate: null,
    temperature_c: 37.1,
    spo2_percent: 98,
    weight_kg: null,
    urine_output_ml: 320,
    notes: "Post-labetalol. Urine output 8h total.",
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
];

export const DEMO_LABS_1: LabResult[] = [
  {
    id: "demo-lab-1a",
    case_id: "demo-case-1",
    encounter_id: null,
    organization_id: "demo-org",
    collected_at: new Date(Date.now() - 1 * 3600000).toISOString(),
    resulted_at: null,
    ordered_by: null,
    test_name: "Urine Protein (dipstick)",
    test_code: null,
    result_value: "2+",
    result_numeric: null,
    units: null,
    reference_range: "Negative to trace",
    is_abnormal: true,
    is_critical: false,
    notes: null,
    created_at: new Date(Date.now() - 1 * 3600000).toISOString(),
  },
  {
    id: "demo-lab-1b",
    case_id: "demo-case-1",
    encounter_id: null,
    organization_id: "demo-org",
    collected_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    resulted_at: null,
    ordered_by: null,
    test_name: "Platelet Count",
    test_code: null,
    result_value: "92",
    result_numeric: 92,
    units: "×10⁹/L",
    reference_range: "150–400",
    is_abnormal: true,
    is_critical: true,
    notes: null,
    created_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
  },
];

export const DEMO_MEDS_1: Medication[] = [
  {
    id: "demo-med-1a",
    case_id: "demo-case-1",
    encounter_id: null,
    organization_id: "demo-org",
    drug_name: "Labetalol",
    generic_name: "labetalol hydrochloride",
    dose: "200mg",
    route: "PO",
    frequency: "BID",
    indication: "Hypertension management",
    prescribing_context: "inpatient",
    is_breastfeeding_flag: true,
    breastfeeding_safety_level: "use_with_caution",
    started_at: null,
    discontinued_at: null,
    notes: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-med-1b",
    case_id: "demo-case-1",
    encounter_id: null,
    organization_id: "demo-org",
    drug_name: "Oxycodone",
    generic_name: "oxycodone hydrochloride",
    dose: "5mg",
    route: "PO",
    frequency: "PRN q4h",
    indication: "Post-operative pain",
    prescribing_context: "inpatient",
    is_breastfeeding_flag: true,
    breastfeeding_safety_level: "use_with_caution",
    started_at: null,
    discontinued_at: null,
    notes: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-med-1c",
    case_id: "demo-case-1",
    encounter_id: null,
    organization_id: "demo-org",
    drug_name: "Ibuprofen",
    generic_name: "ibuprofen",
    dose: "600mg",
    route: "PO",
    frequency: "q6h",
    indication: "Post-operative pain/anti-inflammatory",
    prescribing_context: "inpatient",
    is_breastfeeding_flag: false,
    breastfeeding_safety_level: "safe",
    started_at: null,
    discontinued_at: null,
    notes: null,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_FLAGS_1: RiskFlag[] = [
  {
    id: "demo-flag-1a",
    case_id: "demo-case-1",
    source_note_id: "demo-note-1",
    organization_id: "demo-org",
    risk_type: "possible-preeclampsia-signal",
    severity: "high",
    title: "Postpartum hypertension with features suggestive of preeclampsia",
    description:
      "Two BP readings ≥150/100 mmHg (158/102 and 155/99), combined with proteinuria (2+), frontal headache (7/10), blurred vision, and thrombocytopenia (platelets 92 × 10⁹/L), are consistent with possible postpartum preeclampsia.\n\n" +
      "Calibration note: These BPs are below ACOG's 'severe-range' threshold of ≥160/110 mmHg. However, ACOG Practice Bulletin 222 (2020) recommends antihypertensive treatment when BP is persistently ≥150/100 mmHg postpartum, and the concurrent CNS symptoms and thrombocytopenia significantly elevate clinical concern. The combination of ≥2 severe features (visual disturbance, thrombocytopenia <100) meets ACOG diagnostic criteria for preeclampsia with severe features even without severe-range BP.\n\n" +
      "Platelet count of 92 × 10⁹/L is below the 100 × 10⁹/L threshold - a criterion for severe features and a possible early HELLP indicator. Combined with elevated LFTs (pending), full HELLP assessment is warranted.",
    evidence_sources: [
      { type: "vital", label: "BP reading 1 (pre-medication)", text: "158/102 mmHg - above ACOG treatment threshold of ≥150/100" },
      { type: "vital", label: "BP reading 2 (post-labetalol 200mg)", text: "155/99 mmHg - inadequate response; persistent elevation" },
      { type: "vital", label: "Urine output 8h", text: "320 mL / 8h = 40 mL/h (borderline low; normal ≥30 mL/h)" },
      { type: "lab", label: "Urine protein dipstick", text: "2+ (significant proteinuria; formal quantification pending)" },
      { type: "lab", label: "Platelet count (critical)", text: "92 × 10⁹/L - below 100, meets ACOG severe-features criterion" },
      { type: "note_excerpt", label: "CNS symptoms (severe-features criterion)", text: '"worsening headache rated 7/10 … blurred vision intermittently over past 12 hours"' },
    ],
    suggested_actions: [
      { action: "Recheck BP every 15–30 min until stable below 150/100 mmHg; escalate if reaches ≥160/110 (ACOG PB222)", urgency: "urgent" },
      { action: "Obtain urgently: CBC, LFTs (ALT, AST), creatinine, uric acid - evaluate for HELLP (AST/ALT elevation + platelets <100 + haemolysis)", urgency: "urgent" },
      { action: "Review 24h urine protein or spot PCR (>300 mg/24h confirms proteinuria for preeclampsia diagnosis)", urgency: "urgent" },
      { action: "Assess magnesium sulphate seizure prophylaxis per local protocol (RCOG GTG57, NICE NG133): indicated if severe features confirmed", urgency: "elevated" },
      { action: "Consider second antihypertensive agent if labetalol 200mg BID provides inadequate control; oral nifedipine is a common alternative per ACOG PB222", urgency: "elevated" },
      { action: "Monitor urine output hourly; 320 mL/8h is borderline - fluid balance chart and reassess for oliguria (NICE NG133)", urgency: "elevated" },
    ],
    confidence: 0.87,
    ai_model: "gpt-4o",
    ai_run_id: "demo",
    ai_reasoning:
      "Multiple convergent criteria for severe-features preeclampsia: persistent BP ≥150/100 on two readings; thrombocytopenia <100; CNS symptoms (severe headache, visual changes); proteinuria 2+. " +
      "Supporting guidelines: ACOG Practice Bulletin 222 (2020); RCOG Green-top Guideline 10a (2022); NICE NG133 (2019).",
    review_status: "unreviewed",
    reviewed_by: null,
    reviewed_at: null,
    review_note: null,
    is_active: true,
    superseded_by: null,
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: "demo-flag-1b",
    case_id: "demo-case-1",
    source_note_id: "demo-note-1",
    organization_id: "demo-org",
    risk_type: "breastfeeding-medication-check",
    severity: "moderate",
    title: "Oxycodone prescribed in an actively breastfeeding patient",
    description:
      "Oxycodone (opioid analgesic) is detectable in breast milk. LactMed (NCBI) classifies oxycodone as 'use with caution' in breastfeeding: neonatal exposure via milk is low at standard doses, but sedation and respiratory depression have been reported. Risk increases with maternal doses above 30 mg/day, maternal CYP2D6 ultra-metabolism (not assessed in this patient), or neonatal prematurity.\n\n" +
      "This patient is POD5 post-caesarean and has both ibuprofen 600mg q6h and oxycodone 5mg PRN prescribed. ACOG and WHO both support transitioning to non-opioid analgesia as the primary postoperative pain strategy by POD3–5 when adequate pain control is achievable. Review whether opioid is still clinically necessary.",
    evidence_sources: [
      { type: "medication", label: "Oxycodone 5mg PRN q4h", text: "Opioid - active breast milk transfer (LactMed; M/P ratio 3.4)" },
      { type: "medication", label: "Ibuprofen 600mg q6h", text: "NSAID co-prescribed - non-opioid analgesia already in place" },
      { type: "note_excerpt", label: "Breastfeeding status", text: '"Breastfeeding with some difficulty" - infant at potential risk of exposure' },
    ],
    suggested_actions: [
      { action: "Review pain scores: if controlled with ibuprofen alone at POD5, consider discontinuing oxycodone (ACOG post-caesarean analgesic ladder)", urgency: "routine" },
      { action: "If opioid ongoing: use minimum effective dose; advise timing feeds 2–3h after last dose (peak milk level period)", urgency: "routine" },
      { action: "Advise patient to monitor infant for signs of opioid exposure: unusual sedation, poor feeding, limpness, altered breathing", urgency: "routine" },
      { action: "Consider lactation consultant referral for breastfeeding difficulty noted in notes", urgency: "routine" },
    ],
    confidence: 0.82,
    ai_model: "gpt-4o",
    ai_run_id: "demo",
    ai_reasoning:
      "Active breastfeeding documented; oxycodone in current medication list. No CYP2D6 status on record. " +
      "Supporting guidance: NIH LactMed (oxycodone entry); ACOG Committee Opinion 711; WHO Model Formulary for Children (breastfeeding classification).",
    review_status: "unreviewed",
    reviewed_by: null,
    reviewed_at: null,
    review_note: null,
    is_active: true,
    superseded_by: null,
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
];

// ── Case 2: Breastfeeding medication caution (codeine) ────────────────────
export const DEMO_CASE_2: Case = {
  id: "demo-case-2",
  organization_id: "demo-org",
  created_by: "demo-user",
  assigned_to: null,
  reference_code: "CASE-2025-0038",
  stage: "postpartum_early",
  gestational_age_weeks: 39,
  days_postpartum: 10,
  delivery_mode: "vaginal",
  status: "open",
  priority: "elevated",
  flag_count_critical: 0,
  flag_count_high: 1,
  flag_count_moderate: 1,
  notes: null,
  metadata: {},
  created_at: new Date(Date.now() - 8 * 3600000).toISOString(),
  updated_at: new Date(Date.now() - 1 * 3600000).toISOString(),
};

export const DEMO_NOTE_2: SourceNote = {
  id: "demo-note-2",
  case_id: "demo-case-2",
  encounter_id: null,
  organization_id: "demo-org",
  submitted_by: "demo-user",
  note_type: "progress",
  raw_text: `POD10 post-vaginal delivery. 28-year-old G1P1. Patient presents to postpartum outpatient clinic for wound check. Reports increased perineal pain over past 48 hours and purulent discharge from episiotomy site. Temperature 38.2°C. Heart rate 96. BP 118/74. Perineum: grade 2 episiotomy with approximately 2 cm area of dehiscence, surrounding erythema and induration, purulent exudate. Diagnosed with wound infection. Started on metronidazole 400mg PO TID and cefalexin 500mg PO QID. Patient is exclusively breastfeeding a well 10-day-old. Family history of codeine ultra-metabolism. Also prescribed codeine 30mg PRN for perineal pain, as ibuprofen was reportedly causing GI distress. Will follow up in 48h for wound reassessment.`,
  word_count: 130,
  extraction_status: "complete",
  extraction_error: null,
  extracted_at: new Date(Date.now() - 1 * 3600000).toISOString(),
  created_at: new Date(Date.now() - 8 * 3600000).toISOString(),
};

export const DEMO_FLAGS_2: RiskFlag[] = [
  {
    id: "demo-flag-2a",
    case_id: "demo-case-2",
    source_note_id: "demo-note-2",
    organization_id: "demo-org",
    risk_type: "breastfeeding-medication-check",
    severity: "high",
    title: "Codeine in breastfeeding with documented family CYP2D6 ultra-metabolism - high-risk combination",
    description:
      "Codeine is an inactive prodrug requiring hepatic CYP2D6 metabolism to its active form, morphine. In CYP2D6 ultra-metabolisers (UM), this conversion is rapid and excessive, causing morphine levels in breast milk to rise to potentially toxic concentrations for a breastfed infant.\n\n" +
      "This case documents a family history of codeine ultra-metabolism - the strongest available proxy for maternal UM phenotype absent genetic testing. This risk factor, combined with exclusive breastfeeding of a 10-day-old, constitutes the exact clinical scenario described in the 2006 Koren et al. Lancet case report (the index case of a neonatal morphine death via breast milk in a UM mother) and subsequent FDA regulatory action.\n\n" +
      "In 2017, the FDA issued a black box contraindication: 'Codeine should not be used in breastfeeding women because of the potential for serious adverse reactions in breastfed infants, including excess sleepiness, difficulty breastfeeding, or serious breathing problems that could result in death.' (FDA Drug Safety Communication, April 2017.)\n\n" +
      "CYP2D6 UM prevalence is approximately 1–2% in most European populations and up to 29% in North African and Ethiopian populations (Ingelman-Sundberg, 2004). Family history of ultra-metabolism constitutes a significant red flag.",
    evidence_sources: [
      { type: "medication", label: "Codeine 30mg PO PRN (prescribed)", text: "Prodrug - requires CYP2D6 → morphine conversion; UM phenotype causes dangerously elevated milk morphine" },
      { type: "note_excerpt", label: "Breastfeeding status", text: '"exclusively breastfeeding a well 10-day-old" - infant in highest-risk window (immature blood-brain barrier, limited drug clearance)' },
      { type: "note_excerpt", label: "Family history (key risk factor)", text: '"Family history of codeine ultra-metabolism" - strongest available UM phenotype proxy; genetic testing not documented' },
    ],
    suggested_actions: [
      { action: "Discontinue codeine immediately - FDA black box contraindication in breastfeeding (FDA DSC April 2017)", urgency: "urgent" },
      { action: "Substitute: paracetamol 1g q6h ± ibuprofen 400–600mg q6h are first-line for perineal pain in breastfeeding (LactMed; RCOG BFN guidelines)", urgency: "urgent" },
      { action: "If opioid analgesia is clinically necessary: tramadol is also contraindicated in breastfeeding. Consider pharmacist/specialist review.", urgency: "urgent" },
      { action: "If any codeine has already been administered: monitor infant closely for sedation, poor feeding, mottled skin, slow/laboured breathing - seek paediatric review if any signs present", urgency: "urgent" },
    ],
    confidence: 0.94,
    ai_model: "gpt-4o",
    ai_run_id: "demo",
    ai_reasoning:
      "High-confidence flag: documented family history of CYP2D6 ultra-metabolism + exclusive breastfeeding of neonate + codeine prescription. " +
      "This is a named FDA regulatory contraindication with an established neonatal fatality case series. " +
      "References: Koren G et al. Lancet 2006;368:704; FDA Drug Safety Communication April 20 2017; " +
      "Madadi P et al. Clin Pharmacol Ther 2009;85:31–35; Ingelman-Sundberg M. Drug Metab Pharmacokinet 2004;19:79.",
    review_status: "unreviewed",
    reviewed_by: null,
    reviewed_at: null,
    review_note: null,
    is_active: true,
    superseded_by: null,
    created_at: new Date(Date.now() - 1 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 3600000).toISOString(),
  },
  {
    id: "demo-flag-2b",
    case_id: "demo-case-2",
    source_note_id: "demo-note-2",
    organization_id: "demo-org",
    risk_type: "infection-signal",
    severity: "moderate",
    title: "Episiotomy wound infection (SSSI) with low-grade systemic response",
    description:
      "Presentation is consistent with a superficial surgical site infection (SSSI) of the episiotomy wound: grade 2 wound dehiscence (2 cm), surrounding erythema, induration, and purulent exudate at POD10. Combined with temperature 38.2°C and tachycardia (HR 96), this may represent an early localised systemic inflammatory response.\n\n" +
      "The fever (38.2°C) is above the RCOG and ACOG threshold of 38.0°C for puerperal pyrexia, and tachycardia >90 bpm in the context of infection warrants qSOFA consideration (though this presentation does not yet meet full sepsis criteria).\n\n" +
      "Risk factors in this case: vacuum-assisted delivery and prolonged second stage are established risk factors for perineal wound complications (Aukee & Tihtonen, Acta Obstet Gynecol 2012). Metronidazole + cefalexin is an appropriate dual-agent regimen targeting anaerobes and aerobic skin flora respectively, per RCOG Green-top Guideline 64a (Bacterial Sepsis Following Pregnancy).",
    evidence_sources: [
      { type: "vital", label: "Temperature", text: "38.2°C - above puerperal pyrexia threshold of 38.0°C (RCOG GTG 64a)" },
      { type: "vital", label: "Heart rate", text: "96 bpm - elevated; monitor for sepsis progression (qSOFA trigger at HR ≥100)" },
      { type: "note_excerpt", label: "Wound assessment", text: '"2 cm area of dehiscence, surrounding erythema and induration, purulent exudate" - meets clinical criteria for SSSI' },
    ],
    suggested_actions: [
      { action: "48h wound review as planned - use clinical scoring (REEDA scale or similar) to document healing trajectory", urgency: "routine" },
      { action: "Wound swab for culture and sensitivities to guide antibiotic choice if clinical progression occurs", urgency: "routine" },
      { action: "Confirm no cefalexin allergy before dispensing (beta-lactam cross-reactivity with penicillin allergy: ~1–2% with true allergy)", urgency: "routine" },
      { action: "Advise patient to return urgently if: fever >38.5°C, HR >100, spreading cellulitis, or systemic deterioration (qSOFA ≥2)", urgency: "routine" },
      { action: "Review wound healing and antibiotic response at the 7-day postpartum appointment", urgency: "routine" },
    ],
    confidence: 0.79,
    ai_model: "gpt-4o",
    ai_run_id: "demo",
    ai_reasoning:
      "Clinical findings meet RCOG criteria for puerperal wound infection with mild systemic response. " +
      "Not meeting full sepsis criteria at this point but monitoring warranted. " +
      "References: RCOG Green-top Guideline 64a (2012, updated 2020); Aukee P & Tihtonen K, Acta Obstet Gynecol 2012; Singer M et al. JAMA 2016 (Sepsis-3 definitions).",
    review_status: "unreviewed",
    reviewed_by: null,
    reviewed_at: null,
    review_note: null,
    is_active: true,
    superseded_by: null,
    created_at: new Date(Date.now() - 1 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 3600000).toISOString(),
  },
];

// ── Case 3: Postpartum infection / follow-up gap ──────────────────────────
export const DEMO_CASE_3: Case = {
  id: "demo-case-3",
  organization_id: "demo-org",
  created_by: "demo-user",
  assigned_to: null,
  reference_code: "CASE-2025-0035",
  stage: "postpartum_late",
  gestational_age_weeks: 40,
  days_postpartum: 21,
  delivery_mode: "vaginal",
  status: "open",
  priority: "elevated",
  flag_count_critical: 0,
  flag_count_high: 1,
  flag_count_moderate: 2,
  notes: null,
  metadata: {},
  created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
  updated_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
};

export const DEMO_NOTE_3: SourceNote = {
  id: "demo-note-3",
  case_id: "demo-case-3",
  encounter_id: null,
  organization_id: "demo-org",
  submitted_by: "demo-user",
  note_type: "progress",
  raw_text: `3-week postpartum review. 35-year-old G3P3. Presented to ED at 21 days postpartum. Spontaneous vaginal delivery at 40 weeks, vacuum-assisted, prolonged second stage (3.5 hours). Patient reports 5-day history of worsening lower abdominal pain, foul-smelling lochia, and malaise. She did not attend her scheduled 2-week postpartum check. Temperature 38.7°C. Heart rate 108. BP 102/64. Uterus mildly tender on palpation, not involuted fully for 3 weeks. WBC 16.4, CRP 48. IV access obtained. IV gentamicin and clindamycin initiated per endometritis protocol. Blood cultures drawn. Social context: primary carer for three children under 5, limited support, has not filled iron prescription from delivery (Hb 8.9 on admission). Concerns raised re: patient access to follow-up. Referred to social work. Iron infusion planned.`,
  word_count: 148,
  extraction_status: "complete",
  extraction_error: null,
  extracted_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
  created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
};

export const DEMO_VITALS_3: VitalSigns[] = [
  {
    id: "demo-vital-3a",
    case_id: "demo-case-3",
    encounter_id: null,
    organization_id: "demo-org",
    recorded_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
    recorded_by: null,
    systolic_bp: 102,
    diastolic_bp: 64,
    heart_rate: 108,
    respiratory_rate: null,
    temperature_c: 38.7,
    spo2_percent: 97,
    weight_kg: null,
    urine_output_ml: null,
    notes: "On admission to ED",
    created_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
  },
];

export const DEMO_LABS_3: LabResult[] = [
  {
    id: "demo-lab-3a",
    case_id: "demo-case-3",
    encounter_id: null,
    organization_id: "demo-org",
    collected_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
    resulted_at: null,
    ordered_by: null,
    test_name: "WBC",
    test_code: null,
    result_value: "16.4",
    result_numeric: 16.4,
    units: "×10⁹/L",
    reference_range: "4.0–11.0",
    is_abnormal: true,
    is_critical: false,
    notes: null,
    created_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
  },
  {
    id: "demo-lab-3b",
    case_id: "demo-case-3",
    encounter_id: null,
    organization_id: "demo-org",
    collected_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
    resulted_at: null,
    ordered_by: null,
    test_name: "CRP",
    test_code: null,
    result_value: "48",
    result_numeric: 48,
    units: "mg/L",
    reference_range: "<10",
    is_abnormal: true,
    is_critical: false,
    notes: null,
    created_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
  },
  {
    id: "demo-lab-3c",
    case_id: "demo-case-3",
    encounter_id: null,
    organization_id: "demo-org",
    collected_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
    resulted_at: null,
    ordered_by: null,
    test_name: "Haemoglobin",
    test_code: null,
    result_value: "8.9",
    result_numeric: 8.9,
    units: "g/dL",
    reference_range: "12.0–16.0",
    is_abnormal: true,
    is_critical: true,
    notes: null,
    created_at: new Date(Date.now() - 0.75 * 3600000).toISOString(),
  },
];

export const DEMO_FLAGS_3: RiskFlag[] = [
  {
    id: "demo-flag-3a",
    case_id: "demo-case-3",
    source_note_id: "demo-note-3",
    organization_id: "demo-org",
    risk_type: "infection-signal",
    severity: "high",
    title: "Probable postpartum endometritis with early sepsis indicators",
    description:
      "Clinical, laboratory, and history findings are consistent with postpartum endometritis presenting at day 21. Endometritis typically presents in the first 5–10 days postpartum, but late presentations (>2 weeks) do occur, particularly following complicated deliveries.\n\n" +
      "This patient has all four classical diagnostic criteria for endometritis (Sweet & Gibbs, 2009): (1) uterine tenderness; (2) fever ≥38.0°C (38.7°C); (3) purulent or malodorous lochia; (4) leucocytosis (WBC 16.4 × 10⁹/L). CRP 48 mg/L supports an active inflammatory process.\n\n" +
      "Sepsis screening: Under Sepsis-3 criteria (Singer et al. JAMA 2016), the patient currently has qSOFA score of 2/3 (HR 108 ≥ 100; altered mentation not documented). SIRS criteria are also met (temp >38°C, HR >90, WBC >12). Full sepsis workup (blood cultures, lactate) has been appropriately initiated. IV gentamicin + clindamycin is the ACOG-recommended first-line regimen for postpartum endometritis and is appropriate here.\n\n" +
      "Risk factors present: vacuum-assisted delivery, prolonged second stage (3.5h), and missed 2-week follow-up during the likely onset of symptoms are all documented risk factors.",
    evidence_sources: [
      { type: "vital", label: "Temperature", text: "38.7°C - above diagnostic threshold; above qSOFA criteria" },
      { type: "vital", label: "Heart rate", text: "108 bpm - qSOFA criterion met (≥100); SIRS criterion met (≥90)" },
      { type: "vital", label: "Blood pressure", text: "102/64 mmHg - low; assess for sepsis-induced hypotension (MAP <65 would meet septic shock criterion)" },
      { type: "lab", label: "WBC", text: "16.4 × 10⁹/L - leucocytosis (SIRS criterion: >12)" },
      { type: "lab", label: "CRP", text: "48 mg/L - elevated; active inflammatory response" },
      { type: "note_excerpt", label: "Symptom history", text: '"5-day history of worsening lower abdominal pain, foul-smelling lochia, and malaise" - onset ~POD16' },
      { type: "note_excerpt", label: "Risk factors", text: '"vacuum-assisted, prolonged second stage (3.5 hours)" - established endometritis risk factors' },
    ],
    suggested_actions: [
      { action: "Check blood culture sensitivities at 48h and step down to targeted oral antibiotics when clinically appropriate (ACOG Practice Bulletin)", urgency: "urgent" },
      { action: "Monitor BP closely - 102/64 is low; reassess MAP and urine output to exclude early septic shock (MAP target >65 mmHg per Surviving Sepsis Campaign)", urgency: "urgent" },
      { action: "Obtain serum lactate if not already done - elevated lactate (>2 mmol/L) is a septic shock criterion independent of BP (Surviving Sepsis Campaign 2021)", urgency: "urgent" },
      { action: "Reassess clinical response at 24–48h: persistent fever after 48h of IV antibiotics warrants imaging (pelvic USS) to exclude tubo-ovarian abscess or retained products", urgency: "elevated" },
      { action: "Address haemoglobin 8.9 g/dL - iron infusion planned; reassess Hb post-infusion before discharge; target Hb >100 g/L pre-discharge (RCOG PPH guideline)", urgency: "elevated" },
    ],
    confidence: 0.91,
    ai_model: "gpt-4o",
    ai_run_id: "demo",
    ai_reasoning:
      "All four Sweet & Gibbs diagnostic criteria for endometritis met. qSOFA 2/3 - sepsis workup appropriately initiated. " +
      "References: Sweet RL & Gibbs RS. Infectious Diseases of the Female Genital Tract, 5th ed. 2009; " +
      "ACOG Practice Bulletin 120 (Postpartum Hemorrhage and Endometritis); " +
      "Singer M et al. JAMA 2016;315(8):801 (Sepsis-3 definitions); " +
      "Evans L et al. Crit Care Med 2021 (Surviving Sepsis Campaign International Guidelines).",
    review_status: "unreviewed",
    reviewed_by: null,
    reviewed_at: null,
    review_note: null,
    is_active: true,
    superseded_by: null,
    created_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
  },
  {
    id: "demo-flag-3b",
    case_id: "demo-case-3",
    source_note_id: "demo-note-3",
    organization_id: "demo-org",
    risk_type: "followup-gap",
    severity: "moderate",
    title: "Missed 2-week postpartum review - infection likely developing at that time",
    description:
      "This patient presented to the ED at POD21 with a 5-day symptom history, suggesting symptom onset at approximately POD16. The scheduled 2-week (POD14) postpartum check was not attended - meaning the window for early detection fell precisely when symptoms were beginning.\n\n" +
      "The ACOG Postpartum Taskforce (2018) found that over 40% of postpartum women do not attend their scheduled 6-week follow-up. The UK MBRRACE-UK 2023 report found that inadequate follow-up was a contributing factor in 27% of maternal deaths from sepsis reviewed. This case illustrates that structural gaps in postpartum care can have direct clinical consequences.\n\n" +
      "Social context documented: sole carer for three children under 5, limited social support. These are recognised barriers to postpartum attendance (Tully et al. Matern Child Health J, 2017). A social work referral has been initiated - this is appropriate.",
    evidence_sources: [
      { type: "note_excerpt", label: "Missed appointment", text: '"She did not attend her scheduled 2-week postpartum check" - missed during probable symptom onset window' },
      { type: "note_excerpt", label: "Symptom timeline", text: '"5-day history" at POD21 → onset ~POD16, near the missed POD14 appointment' },
      { type: "note_excerpt", label: "Social barriers", text: '"primary carer for three children under 5, limited support" - documented access barriers' },
    ],
    suggested_actions: [
      { action: "Document this missed-care episode in clinical governance records per local policy - avoidable delay in presentation warrants review", urgency: "routine" },
      { action: "Before discharge: confirm a follow-up appointment with date, time, and phone reminders (ACOG Postpartum Taskforce recommendation)", urgency: "routine" },
      { action: "Explore community midwifery or health visitor home visit for patients with documented attendance barriers (NICE NG194)", urgency: "routine" },
      { action: "Social work referral already initiated - ensure this is linked with ongoing maternity care team (not a standalone referral)", urgency: "routine" },
    ],
    confidence: 0.88,
    ai_model: "gpt-4o",
    ai_run_id: "demo",
    ai_reasoning:
      "Symptom onset timeline and missed appointment window are clearly documented and temporally coincident. " +
      "References: ACOG Postpartum Taskforce Committee Opinion 736 (2018); " +
      "MBRRACE-UK Maternal Mortality Report 2023 (RCOG); " +
      "Tully KP et al. Matern Child Health J 2017;21:1641; NICE NG194 (Postnatal care, 2021).",
    review_status: "unreviewed",
    reviewed_by: null,
    reviewed_at: null,
    review_note: null,
    is_active: true,
    superseded_by: null,
    created_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
  },
  {
    id: "demo-flag-3c",
    case_id: "demo-case-3",
    source_note_id: "demo-note-3",
    organization_id: "demo-org",
    risk_type: "hemorrhage-concern",
    severity: "moderate",
    title: "Postpartum anaemia (Hb 8.9 g/dL) - iron prescription not filled due to social barriers",
    description:
      "Haemoglobin 8.9 g/dL on admission classifies as moderate anaemia per WHO criteria (Hb 7.0–9.9 g/dL). At POD21, the primary aetiology is almost certainly untreated postpartum iron deficiency anaemia following a delivery with blood loss (documented iron prescription at delivery).\n\n" +
      "WHO (2012) defines postpartum anaemia as Hb <11.0 g/dL in the first 2 weeks and <12.0 g/dL thereafter. Moderate postpartum anaemia (Hb 7–9.9 g/dL) is associated with increased fatigue, impaired early mother-infant bonding, reduced breastfeeding initiation, and prolonged recovery. At Hb 8.9 g/dL in the context of active infection and BP 102/64, haemodynamic reserve is limited.\n\n" +
      "The untreated anaemia is framed here as a social care gap: the prescription was issued but not filled, likely due to the same access barriers (sole carer, limited support) that contributed to the missed follow-up. Iron deficiency anaemia affects approximately 10–25% of postpartum women globally (Milman, 2011).\n\n" +
      "IV iron (ferric carboxymaltose or iron sucrose) is the appropriate treatment at this Hb level: oral iron absorption is impaired in the context of inflammation (hepcidin upregulation), and the clinical timeline warrants faster repletion.",
    evidence_sources: [
      { type: "lab", label: "Haemoglobin (critical)", text: "8.9 g/dL - WHO moderate anaemia (<9.0); below RCOG PPH guideline pre-discharge target of >100 g/L" },
      { type: "note_excerpt", label: "Treatment gap", text: '"has not filled iron prescription from delivery" - ~3-week untreated iron deficiency' },
      { type: "note_excerpt", label: "Social context", text: '"limited support, primary carer for three children under 5" - structural barrier to pharmacy access' },
    ],
    suggested_actions: [
      { action: "Proceed with IV iron infusion (ferric carboxymaltose preferred in postpartum; single dose 1000mg or weight-based) - oral absorption impaired with active infection", urgency: "elevated" },
      { action: "Reassess Hb 48–72h post-infusion before discharge; target ≥100 g/L per RCOG PPH guideline", urgency: "routine" },
      { action: "Arrange discharge iron supply through pharmacy or community nursing - do not repeat oral-only prescription without addressing access barrier", urgency: "routine" },
      { action: "Review breastfeeding support: maternal anaemia is a risk factor for milk supply difficulties and reduced lactation duration (Beard et al. J Nutr 2005)", urgency: "routine" },
    ],
    confidence: 0.85,
    ai_model: "gpt-4o",
    ai_run_id: "demo",
    ai_reasoning:
      "Critical Hb documented; untreated iron prescription clearly noted; social barriers explicitly described. " +
      "References: WHO guideline: haemoglobin concentrations for the diagnosis of anaemia (2011); " +
      "Milman N. Int J Gynaecol Obstet 2011;115:295; " +
      "RCOG Postpartum Haemorrhage Green-top Guideline 52 (2016); " +
      "Ganzoni AM. Schweiz Med Wochenschr 1970 (IV iron dose calculation); " +
      "Beard JL et al. J Nutr 2005;135:1217.",
    review_status: "unreviewed",
    reviewed_by: null,
    reviewed_at: null,
    review_note: null,
    is_active: true,
    superseded_by: null,
    created_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
  },
];

export const DEMO_TASKS_3: FollowUpTask[] = [
  {
    id: "demo-task-3a",
    case_id: "demo-case-3",
    risk_flag_id: "demo-flag-3b",
    organization_id: "demo-org",
    task_type: "specialist_referral",
    title: "Social work referral - follow-up barriers",
    description: "Assess and address structural barriers to postpartum care. Patient is primary carer with limited support network.",
    due_date: null,
    urgency: "within_24h",
    assigned_to: null,
    completed_by: null,
    completed_at: null,
    status: "in_progress",
    notes: null,
    created_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
  },
  {
    id: "demo-task-3b",
    case_id: "demo-case-3",
    risk_flag_id: "demo-flag-3a",
    organization_id: "demo-org",
    task_type: "lab_recheck",
    title: "Blood cultures 48h review",
    description: "Review blood culture sensitivities and adjust antibiotic regimen if indicated.",
    due_date: new Date(Date.now() + 48 * 3600000).toISOString().split("T")[0],
    urgency: "within_48h",
    assigned_to: null,
    completed_by: null,
    completed_at: null,
    status: "pending",
    notes: null,
    created_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 0.5 * 3600000).toISOString(),
  },
];

// ── Demo audit events ─────────────────────────────────────────────────────
export const DEMO_AUDIT_1: AuditEvent[] = [
  {
    id: "demo-audit-1a",
    organization_id: "demo-org",
    user_id: "demo-user",
    case_id: "demo-case-1",
    event_type: "case.created",
    actor_role: "clinician",
    resource_type: "case",
    resource_id: null,
    payload: { reference_code: "CASE-2025-0041", stage: "postpartum_early" },
    ip_address: null,
    user_agent: null,
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: "demo-audit-1b",
    organization_id: "demo-org",
    user_id: "demo-user",
    case_id: "demo-case-1",
    event_type: "note.submitted",
    actor_role: "clinician",
    resource_type: "source_note",
    resource_id: null,
    payload: { note_type: "progress", word_count: 152 },
    ip_address: null,
    user_agent: null,
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: "demo-audit-1c",
    organization_id: "demo-org",
    user_id: null,
    case_id: "demo-case-1",
    event_type: "ai.extraction_complete",
    actor_role: null,
    resource_type: "source_note",
    resource_id: null,
    payload: { entities_extracted: 12, model: "gpt-4o-mini" },
    ip_address: null,
    user_agent: null,
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: "demo-audit-1d",
    organization_id: "demo-org",
    user_id: null,
    case_id: "demo-case-1",
    event_type: "ai.analysis_complete",
    actor_role: null,
    resource_type: "case",
    resource_id: null,
    payload: { flag_count: 2, any_urgent: true, model: "gpt-4o" },
    ip_address: null,
    user_agent: null,
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
];

// ── Aggregated demo collections ───────────────────────────────────────────
export const ALL_DEMO_CASES = [DEMO_CASE_1, DEMO_CASE_2, DEMO_CASE_3];

export const DEMO_DATA_BY_CASE: Record<string, {
  caseData: Case;
  note: SourceNote;
  flags: RiskFlag[];
  vitals: VitalSigns[];
  labs: LabResult[];
  medications: Medication[];
  tasks: FollowUpTask[];
  audit: AuditEvent[];
}> = {
  "demo-case-1": {
    caseData: DEMO_CASE_1,
    note: DEMO_NOTE_1,
    flags: DEMO_FLAGS_1,
    vitals: DEMO_VITALS_1,
    labs: DEMO_LABS_1,
    medications: DEMO_MEDS_1,
    tasks: [],
    audit: DEMO_AUDIT_1,
  },
  "demo-case-2": {
    caseData: DEMO_CASE_2,
    note: DEMO_NOTE_2,
    flags: DEMO_FLAGS_2,
    vitals: [],
    labs: [],
    medications: [],
    tasks: [],
    audit: [],
  },
  "demo-case-3": {
    caseData: DEMO_CASE_3,
    note: DEMO_NOTE_3,
    flags: DEMO_FLAGS_3,
    vitals: DEMO_VITALS_3,
    labs: DEMO_LABS_3,
    medications: [],
    tasks: DEMO_TASKS_3,
    audit: [],
  },
};
