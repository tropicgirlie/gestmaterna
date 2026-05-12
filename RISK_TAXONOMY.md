# Materna Risk Taxonomy

## Overview

Materna uses a constrained, named taxonomy for risk classification. All AI-generated flags must map to one of the types below. This prevents the model from inventing novel categories and keeps output reviewable and consistent.

---

## Risk types

### `hypertension-risk`

**Severity range:** moderate → high

**Definition:** Blood pressure elevation that warrants monitoring or intervention review, without meeting criteria for possible preeclampsia.

**Required evidence:**
- At least one documented BP reading with systolic ≥ 140 or diastolic ≥ 90
- OR documented antihypertensive medication in postpartum period
- OR history of gestational hypertension

**Prohibited claims:**
- Do not say patient "has hypertension" unless explicitly diagnosed
- Do not recommend starting or stopping medications

---

### `possible-preeclampsia-signal`

**Severity range:** high → critical

**Definition:** Combination of BP elevation with proteinuria, neurological symptoms (headache, visual changes), or laboratory abnormalities (low platelets, elevated LFTs, elevated creatinine).

**Required evidence (minimum 2 of):**
- BP ≥ 150/99 on two readings
- Proteinuria 2+ or greater on dipstick, or 300mg+ on 24h urine/PCR
- Severe headache or visual disturbance documented
- Platelet count < 100
- Elevated LFTs (ALT/AST > 2x upper limit)
- Elevated creatinine

**Prohibited claims:**
- Do not diagnose preeclampsia — use "possible preeclampsia signal" language
- Do not recommend magnesium dosing — suggest "review per unit protocol"

---

### `infection-signal`

**Severity range:** moderate → high

**Definition:** Clinical or laboratory evidence of infection in the postpartum period.

**Subtypes (used in description, not as separate types):**
- Endometritis (uterine tenderness, foul lochia, fever)
- Wound infection (episiotomy, caesarean incision)
- Urinary tract infection
- Mastitis (if documented)
- Sepsis risk (fever + tachycardia + leukocytosis)

**Required evidence:**
- At least one objective sign (fever ≥ 38°C, elevated WBC/CRP) OR
- Clinical finding documented in note (wound exudate, uterine tenderness, foul-smelling lochia)

**Prohibited claims:**
- Do not name a specific organism
- Do not recommend specific antibiotic regimens — suggest "review antibiotic choice per local protocol"

---

### `hemorrhage-concern`

**Severity range:** moderate → critical

**Definition:** Evidence of excessive blood loss, anaemia, or haemodynamic concern in the postpartum period.

**Required evidence:**
- Haemoglobin below lower limit of normal (< 10 g/dL for flag; < 7 g/dL for critical)
- OR documented excessive postpartum bleeding
- OR hypotension in the context of postpartum period
- OR iron deficiency not addressed

**Prohibited claims:**
- Do not say "active haemorrhage" unless explicitly documented
- Do not recommend blood products

---

### `medication-caution`

**Severity range:** low → high

**Definition:** Medication-related concern in postpartum context, outside of breastfeeding-specific concerns.

**Examples:**
- NSAIDs with suspected renal impairment
- Opioids with sedation risk
- Potential drug interactions
- Dose concerns relative to documented clinical status

**Required evidence:**
- Named medication must be present in the note or structured data
- Concern must be grounded in a documented clinical finding

**Prohibited claims:**
- Do not recommend stopping medications
- Do not quote specific dosing thresholds as clinical guidance

---

### `breastfeeding-medication-check`

**Severity range:** moderate → high

**Definition:** A prescribed or documented medication with a breastfeeding safety concern, with documented evidence that the patient is breastfeeding.

**Required evidence:**
- Patient must be documented as breastfeeding
- Named medication must be present
- Known breastfeeding caution must exist (e.g., opioids, tetracyclines, certain antibiotics, specific psychiatric medications)

**Special cases:**
- Codeine with documented CYP2D6 ultra-metabolism risk → severity: high
- Chemotherapy agents → severity: critical (but unlikely in postpartum scope)

**Prohibited claims:**
- Do not tell patients to stop breastfeeding
- Do not recommend formula use
- Reference LactMed or Briggs as authoritative sources in suggested actions

---

### `followup-gap`

**Severity range:** low → moderate

**Definition:** Identified gap in follow-up planning or a missed appointment.

**Examples:**
- Documented missed postpartum check
- No follow-up plan mentioned for an active clinical concern
- Prescription not filled or not collected
- Specialist referral not actioned

**Required evidence:**
- Explicit mention of missed appointment, OR
- Active concern with no documented follow-up plan

---

### `urgent-review-recommended`

**Severity range:** high → critical

**Definition:** Reserved for cases where multiple concurrent signals converge to suggest urgent clinical attention is warranted.

**Usage:** Only applied when 2 or more other flag types are present at high/critical severity with converging evidence. Should not be applied as a standalone flag without underlying evidence.

**Prohibited claims:**
- Do not say "call emergency team"
- Suggest "urgent clinical review" and cite the converging signals

---

## Severity levels

| Level | Definition | Typical timeframe |
|---|---|---|
| `critical` | Immediate potential threat requiring urgent action | Immediate |
| `high` | Significant concern requiring prompt review | Within hours |
| `moderate` | Important signal warranting timely follow-up | Same day / next appointment |
| `low` | Minor signal for routine monitoring | As scheduled |
| `info` | Informational note — no immediate action | Background awareness |

---

## Prohibited language (apply to all types)

The following language is prohibited in all AI-generated flag titles, descriptions, and suggested actions:

- ❌ "Patient has [diagnosis]" (unless explicitly stated in note)
- ❌ "Prescribe X" / "Give X" / "Start X"
- ❌ "Stop X" / "Discontinue X"
- ❌ "This is an emergency" / "Call 999/911"
- ❌ "AI confirms", "AI diagnoses"
- ❌ "Certainly" / "Definitely" when describing a clinical finding
- ❌ Any language implying autonomous clinical decision

---

## Confidence calibration

| Score range | Label | Meaning |
|---|---|---|
| 0.90–1.00 | High signal confidence | Multiple independent signals converging |
| 0.75–0.89 | Moderate signal confidence | Clear single signal, well-evidenced |
| 0.50–0.74 | Low signal confidence | Possible signal, limited evidence |
| < 0.50 | Uncertain signal | Speculative — should include caveat |

Confidence scores are shown to the clinician with a text label (not a raw number). The label deliberately softens the numerical precision to discourage over-reliance.
