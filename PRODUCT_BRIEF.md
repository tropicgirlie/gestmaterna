# Materna — Product Brief

**Version:** MVP 0.1  
**Product type:** Clinical decision support / workflow tool  
**Audience:** Obstetricians, CNMs, midwives, postpartum care teams  
**Parent brand:** FemHealth.science

---

## Problem

Maternal mortality and morbidity remain unacceptably high, with a disproportionate burden on underserved populations. Many adverse outcomes are preventable with earlier recognition of warning signs.

Key failure modes in postpartum care:

1. **Chart review gaps** — clinicians reviewing cases without a systematic check may miss escalating hypertension, brewing infection, or critical lab values buried in notes
2. **Medication blind spots** — breastfeeding medication safety is under-checked, especially at discharge
3. **Follow-up failure** — patients discharged without robust follow-up plans, particularly those with social barriers to care
4. **Information overload** — complex notes with multiple active issues across shift handovers make it hard to maintain a complete picture
5. **Cognitive load** — skilled clinicians making decisions under time pressure can benefit from a structured second scan

---

## User

**Primary:** OB/GYN, CNM, midwife reviewing postpartum patients on the ward or in outpatient settings.

**Secondary:** Charge nurses, postpartum care coordinators, clinical governance teams.

**Not for:** Patients, families, or any consumer-facing use case.

---

## Wedge

Start with **postpartum chart review** — a high-stakes, high-volume, structured workflow with clear evidence-based risk criteria (BP thresholds, infection signs, breastfeeding medication guidance).

This is a narrow enough domain to build reliable AI-supported analysis without overreaching into general clinical AI territory.

---

## Non-goals (MVP)

- Not a diagnosis engine
- Not an autonomous treatment recommendation system
- Not a consumer-facing pregnancy tracker
- Not a native mobile app
- Not a real-time monitoring system with live vitals ingestion
- Not a FHIR/HL7 integration (roadmap item)
- Does not claim compliance certification (HIPAA, MDR, FDA clearance)

---

## MVP scope

### Core workflow
1. Clinician submits a clinical note (typed or pasted) + optional structured data
2. AI extracts key clinical entities (vitals, labs, medications, symptoms)
3. Risk analysis maps entities to a constrained taxonomy
4. Clinician reviews flags, confirms or dismisses, adds notes
5. Follow-up tasks are tracked
6. Audit trail records all actions

### Initial risk focus areas
- Postpartum hypertension / possible preeclampsia signals
- Infection signals (endometritis, wound infection, UTI)
- Haemorrhage and anaemia concerns
- Medication cautions in postpartum/breastfeeding context
- Follow-up gaps

### Not in MVP risk scope
- Antepartum complications (roadmap)
- Intrapartum monitoring (roadmap)
- Neonatal wellbeing signals

---

## Care framing

Materna is built with the following principles hard-coded into the product:

1. **AI output is always pending clinician review** — no flag is presented as a finding until a clinician confirms it
2. **Source evidence is always shown** — every flag cites the note sentence, vital, or lab that triggered it
3. **Uncertainty is labelled conservatively** — confidence language is deliberately restrained
4. **No autonomous action** — Materna never suggests it has taken or will take clinical action
5. **Disclaimer is persistent** — the decision support disclaimer appears in the sidebar, on every flag, and on the sign-in page

---

## Future features

- Discharge letter pre-fill from extracted entities
- Escalation routing to on-call team
- Organisation-level risk dashboards (aggregate, anonymised)
- FHIR R4 patient/observation import
- Custom risk taxonomies per institution
- Postpartum mental health signal tracking
- Integration with existing EHR systems as a plugin
- Scheduled follow-up reminders
