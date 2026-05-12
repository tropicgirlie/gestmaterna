-- ─────────────────────────────────────────────────────────────
-- Materna — demo seed data
-- Migration: 003_seed_data.sql
--
-- ALL data is fictional. No real patient information.
-- Intended for development/demo environments only.
-- ─────────────────────────────────────────────────────────────

-- Demo organization
insert into organizations (id, name, slug, plan, settings) values (
  '00000000-0000-0000-0000-000000000001',
  'Riverdale Women''s Health Center',
  'riverdale-womens-health',
  'clinical',
  '{"feature_ai_extraction": true, "feature_medication_check": true}'
);

-- Demo users are created via Supabase Auth — see seed instructions in README.
-- These UUIDs are placeholders that work with the Supabase local emulator.

-- ─────────────────────────────────────────────────────────────
-- CASE 1: Postpartum hypertension concern
-- 5 days post-cesarean, BP elevated, reports headache
-- ─────────────────────────────────────────────────────────────
insert into cases (
  id, organization_id, created_by, reference_code,
  stage, gestational_age_weeks, days_postpartum, delivery_mode,
  status, priority,
  flag_count_critical, flag_count_high, flag_count_moderate
) values (
  '00000000-0000-0000-0001-000000000001',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002', -- demo clinician user
  'CASE-2025-0041',
  'postpartum_early', 38, 5, 'cesarean',
  'open', 'urgent',
  0, 2, 1
);

insert into encounters (
  id, case_id, organization_id, encounter_type,
  encounter_date, discharge_date, location, created_by
) values (
  '00000000-0000-0000-0002-000000000001',
  '00000000-0000-0000-0001-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'inpatient',
  '2025-04-07', '2025-04-10',
  'Postpartum Ward B',
  '00000000-0000-0000-0000-000000000002'
);

insert into source_notes (
  id, case_id, encounter_id, organization_id, submitted_by,
  note_type, raw_text, extraction_status, extracted_at
) values (
  '00000000-0000-0000-0003-000000000001',
  '00000000-0000-0000-0001-000000000001',
  '00000000-0000-0000-0002-000000000001',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'progress',
  'POD5 post-LTCS. Patient is a 32-year-old G2P2 who underwent repeat low transverse cesarean section at 38+2 weeks for failed TOLAC. Current visit: patient reports worsening headache rated 7/10, predominantly frontal. She also notes blurred vision intermittently over the past 12 hours and 2+ pitting edema bilateral lower extremities. BP this morning: 158/102 mmHg. Repeat BP 1 hour later: 155/99 mmHg. She received labetalol 200mg PO this morning. Urine output over past 8 hours: 320 mL. Protein on urine dipstick: 2+. No fever. Incision site clean and dry. Lochia normal. Breastfeeding with some difficulty, no mastitis signs noted. Current medications: labetalol 200mg PO BID (started POD3), ibuprofen 600mg q6h, oxycodone 5mg PRN, prenatal vitamins, docusate sodium. Labs pending: CBC, CMP, LFTs, uric acid. Will reassess in 1 hour; consider magnesium sulfate if BP remains elevated or symptoms worsen.',
  'complete',
  now() - interval '2 hours'
);

insert into vital_signs (
  id, case_id, encounter_id, organization_id,
  recorded_at, systolic_bp, diastolic_bp, heart_rate,
  temperature_c, spo2_percent, urine_output_ml, notes
) values
  ('00000000-0000-0000-0004-000000000001',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0000-000000000001',
   now() - interval '3 hours', 158, 102, 84, 37.1, 98, null, 'Pre-medication BP'),
  ('00000000-0000-0000-0004-000000000002',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0000-000000000001',
   now() - interval '2 hours', 155, 99, 82, 37.1, 98, 320, 'Post-labetalol. Urine output 8h total.');

insert into lab_results (
  id, case_id, encounter_id, organization_id,
  collected_at, test_name, result_value, result_numeric, units,
  reference_range, is_abnormal, is_critical
) values
  ('00000000-0000-0000-0005-000000000001',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0000-000000000001',
   now() - interval '1 hour', 'Urine Protein (dipstick)', '2+', null, null,
   'Negative to trace', true, false),
  ('00000000-0000-0000-0005-000000000002',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0000-000000000001',
   now() - interval '30 minutes', 'Platelet Count', '92', 92, '10^9/L',
   '150–400', true, true);

insert into medications (
  id, case_id, encounter_id, organization_id,
  drug_name, generic_name, dose, route, frequency,
  indication, prescribing_context, is_breastfeeding_flag, breastfeeding_safety_level
) values
  ('00000000-0000-0000-0006-000000000001',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0000-000000000001',
   'Labetalol', 'labetalol hydrochloride', '200mg', 'PO', 'BID',
   'Hypertension management', 'inpatient', true, 'use_with_caution'),
  ('00000000-0000-0000-0006-000000000002',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0000-000000000001',
   'Oxycodone', 'oxycodone hydrochloride', '5mg', 'PO', 'PRN q4h',
   'Post-operative pain', 'inpatient', true, 'use_with_caution'),
  ('00000000-0000-0000-0006-000000000003',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0000-000000000001',
   'Ibuprofen', 'ibuprofen', '600mg', 'PO', 'q6h',
   'Post-operative pain/anti-inflammatory', 'inpatient', false, 'safe');

insert into risk_flags (
  id, case_id, source_note_id, organization_id,
  risk_type, severity, title, description,
  evidence_sources, suggested_actions,
  confidence, ai_model, review_status
) values
  ('00000000-0000-0000-0007-000000000001',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0003-000000000001',
   '00000000-0000-0000-0000-000000000001',
   'possible-preeclampsia-signal', 'high',
   'Possible postpartum preeclampsia',
   'Persistent elevated blood pressure (≥150/99 mmHg on two readings), proteinuria (2+), frontal headache, and blurred vision suggest possible postpartum preeclampsia. Platelet count of 92 is concerning for possible HELLP syndrome component.',
   '[{"type":"vital","label":"BP reading 1","text":"158/102 mmHg (3h ago)"},{"type":"vital","label":"BP reading 2","text":"155/99 mmHg (2h ago), post-labetalol"},{"type":"lab","label":"Urine protein dipstick","text":"2+ proteinuria"},{"type":"lab","label":"Platelet count","text":"92 × 10⁹/L (critical — below 100)"},{"type":"note_excerpt","label":"Reported symptoms","text":"worsening headache rated 7/10, blurred vision intermittently over past 12 hours"}]',
   '[{"action":"Recheck BP every 1 hour until stable","urgency":"urgent"},{"action":"Obtain CBC, LFTs, creatinine, uric acid, 24h urine protein or PCR","urgency":"urgent"},{"action":"Review criteria for magnesium sulfate prophylaxis per unit protocol","urgency":"elevated"},{"action":"Assess urine output trend — 320 mL/8h is low; reassess fluid status","urgency":"elevated"}]',
   0.87, 'gpt-4o', 'unreviewed'),

  ('00000000-0000-0000-0007-000000000002',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0003-000000000001',
   '00000000-0000-0000-0000-000000000001',
   'medication-caution', 'moderate',
   'Opioid (oxycodone) prescribed during active breastfeeding',
   'Patient is breastfeeding. Oxycodone is detectable in breast milk and may cause neonatal sedation. With ibuprofen also prescribed, adequate non-opioid pain control may allow dose reduction.',
   '[{"type":"medication","label":"Medication","text":"Oxycodone 5mg PO PRN q4h"},{"type":"note_excerpt","label":"Breastfeeding status","text":"Breastfeeding with some difficulty"}]',
   '[{"action":"Review pain scores — consider whether opioid is still necessary","urgency":"routine"},{"action":"If opioid continued, advise minimum effective dose and timing feeds accordingly","urgency":"routine"},{"action":"Consider lactation consultant referral for breastfeeding difficulty","urgency":"routine"}]',
   0.82, 'gpt-4o', 'unreviewed');

-- ─────────────────────────────────────────────────────────────
-- CASE 2: Breastfeeding medication caution
-- 10 days post-vaginal delivery, prescribed metronidazole + codeine
-- ─────────────────────────────────────────────────────────────
insert into cases (
  id, organization_id, created_by, reference_code,
  stage, gestational_age_weeks, days_postpartum, delivery_mode,
  status, priority,
  flag_count_critical, flag_count_high, flag_count_moderate
) values (
  '00000000-0000-0000-0001-000000000002',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'CASE-2025-0038',
  'postpartum_early', 39, 10, 'vaginal',
  'open', 'elevated',
  0, 1, 1
);

insert into source_notes (
  id, case_id, organization_id, submitted_by,
  note_type, raw_text, extraction_status, extracted_at
) values (
  '00000000-0000-0000-0003-000000000002',
  '00000000-0000-0000-0001-000000000002',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'progress',
  'POD10 post-vaginal delivery. 28-year-old G1P1. Patient presents to postpartum outpatient clinic for wound check. Reports increased perineal pain over past 48 hours and purulent discharge from episiotomy site. Temperature 38.2°C. Heart rate 96. BP 118/74. Perineum: grade 2 episiotomy with approximately 2 cm area of dehiscence, surrounding erythema and induration, purulent exudate. Diagnosed with wound infection. Started on metronidazole 400mg PO TID and cefalexin 500mg PO QID. Patient is exclusively breastfeeding a well 10-day-old. Family history of codeine ultra-metabolism. Also prescribed codeine 30mg PRN for perineal pain, as ibuprofen was reportedly causing GI distress. Will follow up in 48h for wound reassessment.',
  'complete',
  now() - interval '1 hour'
);

insert into risk_flags (
  id, case_id, source_note_id, organization_id,
  risk_type, severity, title, description,
  evidence_sources, suggested_actions,
  confidence, ai_model, review_status
) values
  ('00000000-0000-0000-0007-000000000003',
   '00000000-0000-0000-0001-000000000002',
   '00000000-0000-0000-0003-000000000002',
   '00000000-0000-0000-0000-000000000001',
   'breastfeeding-medication-check', 'high',
   'Codeine prescribed with documented family ultra-metabolism risk — breastfeeding infant',
   'Codeine is a prodrug converted to morphine via CYP2D6. Documented family history of codeine ultra-metabolism significantly increases risk of neonatal morphine toxicity via breast milk. This combination is associated with neonatal deaths. Strong guidance recommends avoiding codeine in breastfeeding mothers, particularly when CYP2D6 ultra-metabolism is suspected.',
   '[{"type":"medication","label":"Medication prescribed","text":"Codeine 30mg PO PRN"},{"type":"note_excerpt","label":"Breastfeeding status","text":"exclusively breastfeeding a well 10-day-old"},{"type":"note_excerpt","label":"Family history","text":"Family history of codeine ultra-metabolism"}]',
   '[{"action":"Discontinue codeine — consider paracetamol/acetaminophen or low-dose naproxen as alternatives","urgency":"urgent"},{"action":"If strong analgesia required, consult with pharmacist regarding opioid alternatives in breastfeeding","urgency":"urgent"},{"action":"If codeine already administered, monitor infant for sedation, poor feeding, limpness","urgency":"urgent"}]',
   0.94, 'gpt-4o', 'unreviewed'),

  ('00000000-0000-0000-0007-000000000004',
   '00000000-0000-0000-0001-000000000002',
   '00000000-0000-0000-0003-000000000002',
   '00000000-0000-0000-0000-000000000001',
   'infection-signal', 'moderate',
   'Episiotomy wound infection with low-grade fever',
   'Wound dehiscence with purulent discharge and surrounding erythema. Mild fever (38.2°C) and tachycardia (HR 96) may represent early systemic response. Antibiotic therapy initiated; monitor for clinical progression.',
   '[{"type":"vital","label":"Temperature","text":"38.2°C"},{"type":"vital","label":"Heart rate","text":"96 bpm"},{"type":"note_excerpt","label":"Wound finding","text":"2 cm area of dehiscence, surrounding erythema and induration, purulent exudate"}]',
   '[{"action":"Review wound at 48h as planned — assess for progression vs improvement","urgency":"routine"},{"action":"Advise patient to return sooner if fever >38.5°C, increasing pain, or systemic symptoms","urgency":"routine"},{"action":"Confirm antibiotic allergy status before prescribing cefalexin","urgency":"routine"}]',
   0.79, 'gpt-4o', 'unreviewed');

-- ─────────────────────────────────────────────────────────────
-- CASE 3: Postpartum infection / follow-up gap
-- 3 weeks post-vaginal delivery, signs of endometritis, missed follow-up
-- ─────────────────────────────────────────────────────────────
insert into cases (
  id, organization_id, created_by, reference_code,
  stage, gestational_age_weeks, days_postpartum, delivery_mode,
  status, priority,
  flag_count_critical, flag_count_high, flag_count_moderate
) values (
  '00000000-0000-0000-0001-000000000003',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'CASE-2025-0035',
  'postpartum_late', 40, 21, 'vaginal',
  'open', 'elevated',
  0, 1, 2
);

insert into source_notes (
  id, case_id, organization_id, submitted_by,
  note_type, raw_text, extraction_status, extracted_at
) values (
  '00000000-0000-0000-0003-000000000003',
  '00000000-0000-0000-0001-000000000003',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'progress',
  '3-week postpartum review. 35-year-old G3P3. Presented to ED at 21 days postpartum. Spontaneous vaginal delivery at 40 weeks, vacuum-assisted, prolonged second stage (3.5 hours). Patient reports 5-day history of worsening lower abdominal pain, foul-smelling lochia, and malaise. She did not attend her scheduled 2-week postpartum check. Temperature 38.7°C. Heart rate 108. BP 102/64. Uterus mildly tender on palpation, not involuted fully for 3 weeks. WBC 16.4, CRP 48. IV access obtained. Iv gentamicin and clindamycin initiated per endometritis protocol. Blood cultures drawn. Social context: primary carer for three children under 5, limited support, has not filled iron prescription from delivery (Hb 8.9 on admission). Concerns raised re: patient access to follow-up. Referred to social work. Iron infusion planned.',
  'complete',
  now() - interval '30 minutes'
);

insert into vital_signs (
  id, case_id, organization_id,
  recorded_at, systolic_bp, diastolic_bp, heart_rate,
  temperature_c, spo2_percent
) values (
  '00000000-0000-0000-0004-000000000003',
  '00000000-0000-0000-0001-000000000003',
  '00000000-0000-0000-0000-000000000001',
  now() - interval '45 minutes', 102, 64, 108, 38.7, 97
);

insert into lab_results (
  id, case_id, organization_id,
  collected_at, test_name, result_value, result_numeric, units,
  reference_range, is_abnormal, is_critical
) values
  ('00000000-0000-0000-0005-000000000003',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0000-000000000001',
   now() - interval '40 minutes', 'WBC', '16.4', 16.4, '10^9/L',
   '4.0–11.0', true, false),
  ('00000000-0000-0000-0005-000000000004',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0000-000000000001',
   now() - interval '40 minutes', 'CRP', '48', 48, 'mg/L',
   '<10', true, false),
  ('00000000-0000-0000-0005-000000000005',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0000-000000000001',
   now() - interval '40 minutes', 'Haemoglobin', '8.9', 8.9, 'g/dL',
   '12.0–16.0', true, true);

insert into risk_flags (
  id, case_id, source_note_id, organization_id,
  risk_type, severity, title, description,
  evidence_sources, suggested_actions,
  confidence, ai_model, review_status
) values
  ('00000000-0000-0000-0007-000000000005',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0003-000000000003',
   '00000000-0000-0000-0000-000000000001',
   'infection-signal', 'high',
   'Probable endometritis — elevated infection markers with uterine tenderness',
   'Clinical and laboratory picture consistent with postpartum endometritis: fever (38.7°C), tachycardia (108), uterine tenderness, foul-smelling lochia, elevated WBC (16.4) and CRP (48), 21 days postpartum after prolonged second stage and vacuum delivery. IV antibiotics appropriately initiated.',
   '[{"type":"vital","label":"Temperature","text":"38.7°C"},{"type":"vital","label":"Heart rate","text":"108 bpm"},{"type":"lab","label":"WBC","text":"16.4 × 10⁹/L"},{"type":"lab","label":"CRP","text":"48 mg/L"},{"type":"note_excerpt","label":"Presenting complaint","text":"5-day history of worsening lower abdominal pain, foul-smelling lochia, and malaise"},{"type":"note_excerpt","label":"Risk factor","text":"prolonged second stage (3.5 hours), vacuum-assisted"}]',
   '[{"action":"Monitor blood culture results and adjust antibiotics accordingly","urgency":"urgent"},{"action":"Reassess clinical response to IV antibiotics at 24–48h","urgency":"urgent"},{"action":"Review haemoglobin trajectory — Hb 8.9 requires iron infusion and monitoring","urgency":"elevated"}]',
   0.91, 'gpt-4o', 'unreviewed'),

  ('00000000-0000-0000-0007-000000000006',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0003-000000000003',
   '00000000-0000-0000-0000-000000000001',
   'followup-gap', 'moderate',
   'Missed 2-week postpartum follow-up appointment',
   'Patient did not attend scheduled 2-week postpartum check. Five-day symptom history before presenting to ED suggests the infection was developing around the time of the missed appointment. Social barriers to follow-up documented.',
   '[{"type":"note_excerpt","label":"Missed appointment","text":"She did not attend her scheduled 2-week postpartum check"},{"type":"note_excerpt","label":"Social context","text":"primary carer for three children under 5, limited support"}]',
   '[{"action":"Address structural barriers to follow-up with social work referral (already initiated)","urgency":"routine"},{"action":"Schedule confirmed postpartum follow-up with reminder system before discharge","urgency":"routine"},{"action":"Document follow-up gap in care coordination notes","urgency":"routine"}]',
   0.88, 'gpt-4o', 'unreviewed'),

  ('00000000-0000-0000-0007-000000000007',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0003-000000000003',
   '00000000-0000-0000-0000-000000000001',
   'hemorrhage-concern', 'moderate',
   'Postpartum anaemia — iron prescription not filled',
   'Haemoglobin 8.9 g/dL on admission. Iron supplementation prescribed at delivery was not filled by patient. Iron infusion now planned. Social context (limited support, sole carer) may have contributed to inability to access pharmacy.',
   '[{"type":"lab","label":"Haemoglobin","text":"8.9 g/dL (critical — below 9.0)"},{"type":"note_excerpt","label":"Treatment gap","text":"has not filled iron prescription from delivery"},{"type":"note_excerpt","label":"Social context","text":"limited support, primary carer for three children under 5"}]',
   '[{"action":"Proceed with iron infusion as planned","urgency":"elevated"},{"action":"Reassess Hb post-infusion before discharge","urgency":"routine"},{"action":"Arrange pharmacy support or home delivery for iron supplementation on discharge","urgency":"routine"}]',
   0.85, 'gpt-4o', 'unreviewed');

insert into follow_up_tasks (
  id, case_id, organization_id,
  task_type, title, description, urgency, status
) values
  ('00000000-0000-0000-0008-000000000001',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0000-000000000001',
   'specialist_referral', 'Social work referral — follow-up barriers',
   'Assess and address structural barriers to postpartum care. Patient is primary carer with limited support network.',
   'within_24h', 'in_progress'),
  ('00000000-0000-0000-0008-000000000002',
   '00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0000-000000000001',
   'lab_recheck', 'Blood cultures 48h review',
   'Review blood culture sensitivities and adjust antibiotic regimen if indicated.',
   'within_48h', 'pending'),
  ('00000000-0000-0000-0008-000000000003',
   '00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0000-000000000001',
   'lab_recheck', 'CBC / LFTs / Uric acid pending',
   'Review pending labs for HELLP screen.',
   'within_24h', 'pending');
