"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { AnatomicalFigurePlaceholder } from "@/components/landing/AnatomicalFigurePlaceholder";

// Editorial landing: micro-motion only; anatomical slot is an explicit non-clinical placeholder.

const DOCS_BASE =
  "https://github.com/tropicgirlie/gestmaterna/blob/main";

function LandingContent() {
  const reduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 14 },
    show: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: reduceMotion
        ? { duration: 0 }
        : { duration: 0.42, delay: i * 0.08, ease: [0.25, 0.1, 0.25, 1] },
    }),
  };

  return (
    <div className="relative min-h-screen bg-[#F5F1EB] flex flex-col font-sans">
      <a
        href="#main-content"
        className="absolute left-4 top-[-120px] z-[100] rounded-[3px] bg-[#2A2422] px-3 py-2 text-sm text-white transition-[top] focus:top-4 focus:outline-none focus:ring-2 focus:ring-[#B05C6B] focus:ring-offset-2 focus:ring-offset-[#F5F1EB]"
      >
        Skip to main content
      </a>

      {/* ── Journal metadata bar ── */}
      <div className="border-b border-[#C9D3DD] bg-[#F5F1EB]">
        <div className="max-w-6xl mx-auto px-6 py-2 flex items-center justify-between">
          <p className="text-[10px] font-sans font-medium tracking-[0.18em] text-[#6B6560] uppercase">
            Materna Clinical&ensp;·&ensp;Postpartum Safety Review&ensp;·&ensp;Clinical Decision Support
          </p>
          <p className="text-[10px] font-sans text-[#6B6560] tracking-wide hidden sm:block">
            A FemHealth.science product
          </p>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="border-b border-[#C9D3DD] bg-[#F5F1EB]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-13 flex items-center justify-between">
          <div className="flex items-baseline gap-2 py-3">
            <span className="font-serif text-[1.35rem] text-[#1E1E1E] tracking-tight leading-none">Materna</span>
            <span className="text-[9px] font-sans font-semibold text-[#B05C6B] tracking-[0.2em] uppercase leading-none">Clinical</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#how-it-works" className="text-xs text-[#6B6560] hover:text-[#1E1E1E] transition-colors hidden md:block">
              How it works
            </a>
            <a href="#focus" className="text-xs text-[#6B6560] hover:text-[#1E1E1E] transition-colors hidden md:block">
              Focus areas
            </a>
            <Link
              href="/demo"
              className="text-xs font-medium text-[#B05C6B] hover:text-[#9a4a59] transition-colors"
            >
              Try demo
            </Link>
            <Link
              href="/login"
              className="text-xs font-medium text-[#1E1E1E] border border-[#C9D3DD] rounded-[3px] px-3.5 py-1.5 hover:bg-[#D8D2C8] transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </nav>

      <main id="main-content" tabIndex={-1} className="outline-none">

        {/* ── Hero ── */}
        <section className="max-w-6xl mx-auto px-6 pt-14 pb-10">
          <p className="text-xs text-[#6B6560] border border-[#C9D3DD] bg-white/70 rounded-[3px] px-3 py-2 mb-6 max-w-2xl">
            <span className="font-medium text-[#1E1E1E]">For clinicians and clinical governance only.</span>{" "}
            This site is not medical advice for patients. If you are unwell postpartum, contact your clinician
            or local emergency services.
          </p>
          <div className="grid lg:grid-cols-[1fr_minmax(0,480px)] gap-12 items-start">

            {/* Left: headline + body */}
            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                show: {
                  transition: {
                    staggerChildren: reduceMotion ? 0 : 0.1,
                  },
                },
              }}
            >
              <motion.p variants={fadeUp} custom={0} className="text-[11px] font-sans font-semibold text-[#B05C6B] tracking-[0.2em] uppercase mb-5">
                Maternal Risk Review · Clinical Decision Support
              </motion.p>
              <motion.h1 variants={fadeUp} custom={1} className="font-serif text-[2.8rem] leading-[1.12] text-[#1E1E1E] tracking-[-0.025em] mb-6 max-w-[560px]">
                Chart review for time-sensitive postpartum risk.
              </motion.h1>
              <motion.p variants={fadeUp} custom={2} className="text-[0.95rem] text-[#3D3835] leading-[1.7] mb-3 max-w-[520px]">
                Materna extracts risk signals from clinical notes and structured data, surfaces them for clinician review, and tracks every decision in a persistent audit trail.
              </motion.p>
              <motion.p variants={fadeUp} custom={3} className="text-sm text-[#6B6560] leading-relaxed mb-8 max-w-[480px]">
                Designed for obstetricians, certified nurse-midwives, and postpartum care teams.
                All AI output requires qualified clinical review.
              </motion.p>
              <motion.div variants={fadeUp} custom={4} className="flex flex-wrap gap-3">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 bg-[#2A2422] text-white text-sm font-medium rounded-[3px] px-5 py-2.5 hover:bg-[#3d3330] transition-colors"
                >
                  View live demo
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 border border-[#C9D3DD] text-[#1E1E1E] text-sm font-medium rounded-[3px] px-5 py-2.5 hover:bg-[#D8D2C8] transition-colors"
                >
                  Clinical sign in
                </Link>
              </motion.div>
            </motion.div>

            {/* Right: regional surveillance snapshots (definitions differ by registry; see footnote) */}
            <motion.div
              className="space-y-3"
              initial="hidden"
              animate="show"
              variants={{
                show: {
                  transition: {
                    staggerChildren: reduceMotion ? 0 : 0.08,
                    delayChildren: reduceMotion ? 0 : 0.28,
                  },
                },
              }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6560]">
                Regional snapshots
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    region: "United States",
                    stat: "717",
                    unit: "deaths",
                    label: "pregnancy-related deaths recorded in 2023 (national surveillance)",
                    source: "CDC Pregnancy Mortality Surveillance System; MMWR 2025",
                  },
                  {
                    region: "United Kingdom",
                    stat: "12.8",
                    unit: "per 100k",
                    label: "maternal deaths per 100,000 maternities (2021-2023)",
                    source: "MBRRACE-UK Saving Lives, Improving Mothers' Care (NPEU Oxford), 2025 report",
                  },
                  {
                    region: "Ireland",
                    stat: "9.0",
                    unit: "per 100k",
                    label: "maternal mortality ratio per 100,000 maternities (2021-2023)",
                    source: "MDE Ireland / National Perinatal Epidemiology Centre, UCC (Data Brief 8)",
                  },
                  {
                    region: "Brazil",
                    stat: "67",
                    unit: "per 100k",
                    label: "modeled maternal deaths per 100,000 live births (2023)",
                    source: "World Bank SH.STA.MMRT; WHO Trends in Maternal Mortality series",
                  },
                ].map((item, i) => (
                  <motion.div
                    key={item.region}
                    variants={fadeUp}
                    custom={i}
                    className="p-3 border border-[#C9D3DD] bg-white/60 rounded-[3px]"
                  >
                    <p className="text-[9px] font-semibold text-[#B05C6B]/85 uppercase tracking-wider mb-1.5">
                      {item.region}
                    </p>
                    <div className="flex items-baseline gap-1.5 mb-1">
                      <p className="font-serif text-2xl text-[#B05C6B] leading-none tracking-tight">
                        {item.stat}
                      </p>
                      <span className="text-[9px] font-semibold text-[#B05C6B]/70 uppercase tracking-wider leading-none">
                        {item.unit}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#1E1E1E] leading-snug mb-1">
                      {item.label}
                    </p>
                    <p className="text-[9px] text-[#6B6560] font-sans leading-snug">
                      {item.source}
                    </p>
                  </motion.div>
                ))}
              </div>
              <div className="space-y-2 pt-1 border-t border-[#C9D3DD]/70">
                <p className="text-[10px] text-[#6B6560] leading-snug">
                  <span className="font-medium text-[#1E1E1E]">Registry note: </span>
                  Countries use different denominators and methods (maternities vs live births; direct surveillance vs
                  modeled estimates). Interpret figures in local clinical governance context, not as a rank order.
                </p>
                <p className="text-[10px] text-[#6B6560] leading-snug">
                  <span className="font-medium text-[#1E1E1E]">United States (MMRC context): </span>
                  84% of reviewed deaths deemed preventable (Trost SL et al., MMWR 2022); 53% of pregnancy-related deaths
                  occurred postpartum (CDC PMSS 2017-2019; Thoma ME et al., Obstet Gynecol 2023).
                </p>
              </div>
            </motion.div>
          </div>

          {/* Clinical context figure (placeholder artwork slot) */}
          <div className="mt-10 pt-10 border-t border-[#C9D3DD] grid lg:grid-cols-[1fr,minmax(0,320px)] gap-10 items-start">
            <div>
              <p className="text-[11px] font-sans font-semibold text-[#B05C6B] tracking-[0.18em] uppercase mb-3">
                Clinical context
              </p>
              <p className="text-sm text-[#3D3835] leading-relaxed max-w-prose mb-4">
                Postpartum physiology and pelvic recovery sit at the centre of hypertension, infection, and medication
                safety reviews. Materna stays note- and labs-first; a future figure lane can carry licensed teaching
                media alongside cited evidence bands.
              </p>
              <p className="text-xs text-[#6B6560] leading-relaxed max-w-prose">
                We use a restrained wireframe placeholder here deliberately: it signals &ldquo;room for anatomical reference&rdquo;
                without implying diagnostic imaging or patient-specific morphology.
              </p>
            </div>
            <AnatomicalFigurePlaceholder />
          </div>
        </section>

        {/* ── Dark evidence band ── */}
        <div className="bg-[#2A2422] border-y border-[#3d3330]">
          <div className="max-w-6xl mx-auto px-6 py-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 mb-7">
              The published evidence base
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  figure: "40%+",
                  text: "of postpartum women do not attend their scheduled 6-week follow-up appointment",
                  source: "ACOG Postpartum Taskforce, Committee Opinion 736, 2018",
                  note: "A structural care gap, not just a patient compliance issue",
                },
                {
                  figure: "58%",
                  text: "of UK maternal deaths from sepsis had substandard care as a contributing factor",
                  source: "MBRRACE-UK Saving Lives, Improving Mothers' Care, 2023",
                  note: "Includes missed or delayed clinical recognition",
                },
                {
                  figure: "2–4×",
                  text: "higher 30-day readmission risk with uncontrolled postpartum hypertension versus normotensive patients",
                  source: "Hirshberg AD et al. Obstet Gynecol 2019;133:26–33",
                  note: "Postpartum hypertension is the leading cause of maternal readmission",
                },
                {
                  figure: "1 in 13",
                  text: "breastfeeding mothers receives a drug classified as 'avoid' or 'use with caution' in LactMed",
                  source: "Rowe H et al. Br J Clin Pharmacol 2013;76:827–835",
                  note: "Codeine, tramadol, and certain psychotropics are the most common",
                },
              ].map((item) => (
                <div key={item.figure}>
                  <p className="font-serif text-4xl text-white leading-none mb-2 tracking-tight">
                    {item.figure}
                  </p>
                  <p className="text-sm text-white/75 leading-relaxed mb-1.5">
                    {item.text}
                  </p>
                  <p className="text-[10px] text-white/35 font-sans mb-1">
                    {item.source}
                  </p>
                  <p className="text-[10px] text-white/25 font-sans italic">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── How it works ── */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-6 py-16">
          <div className="flex items-baseline gap-3 mb-2">
            <h2 className="font-serif text-[2rem] text-[#1E1E1E]">How Materna works</h2>
          </div>
          <p className="text-sm text-[#6B6560] mb-10 max-w-lg leading-relaxed">
            Materna works inside your existing clinical workflow - not instead of it. Every output is a starting point for clinician review, not a conclusion.
          </p>

          <div className="grid gap-0 lg:grid-cols-4">
            {[
              {
                n: "01",
                title: "Submit the clinical note",
                body: "Paste a progress note, discharge summary, or nursing note. Add optional structured data: blood pressure readings, lab values, current medications.",
              },
              {
                n: "02",
                title: "Entities are extracted",
                body: "Key clinical entities - vitals, labs, medications, symptoms, social factors - are extracted from the note text and structured for analysis.",
              },
              {
                n: "03",
                title: "Risk signals are flagged",
                body: "Signals are mapped to a constrained maternal taxonomy. Each flag cites its source evidence - the sentence, vital, or lab that triggered it.",
              },
              {
                n: "04",
                title: "Clinician confirms or dismisses",
                body: "Every flag awaits clinician action. Confirm, dismiss, or mark for follow-up. Suggested review actions are proposals - not clinical orders.",
              },
            ].map((step, i) => (
              <div
                key={step.n}
                className={`p-6 border-t border-[#C9D3DD] ${i < 3 ? "lg:border-r" : ""}`}
              >
                <p className="font-serif text-[2.5rem] text-[#D8D2C8] leading-none mb-4 tracking-tight">
                  {step.n}
                </p>
                <h3 className="text-sm font-semibold text-[#1E1E1E] mb-2 leading-snug">
                  {step.title}
                </h3>
                <p className="text-xs text-[#6B6560] leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Worked example ── */}
        <section className="border-t border-[#C9D3DD] bg-[#FAF7F3]">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <p className="text-[11px] font-sans font-semibold text-[#B05C6B] tracking-[0.2em] uppercase mb-3">
              Worked example
            </p>
            <h2 className="font-serif text-[2rem] text-[#1E1E1E] mb-2">
              A real note, made reviewable
            </h2>
            <p className="text-sm text-[#6B6560] mb-10 max-w-lg leading-relaxed">
              Below is a fictional clinical note and the risk flags Materna would surface for clinician review. All patient data is fictional and for demonstration only.
            </p>

            <div className="grid lg:grid-cols-[1fr_440px] gap-6">
              {/* Note excerpt */}
              <div>
                <p className="text-xs font-semibold text-[#6B6560] uppercase tracking-wide mb-2">
                  Source note (fictional)
                </p>
                <div className="bg-white border border-[#C9D3DD] rounded-[3px] p-5">
                  <p className="text-xs font-sans font-medium text-[#6B6560] mb-3">
                    Progress note · POD5 post-LTCS · Postpartum ward
                  </p>
                  <p className="text-[0.8125rem] text-[#1E1E1E] leading-[1.75] font-mono">
                    POD5 post-LTCS. Patient is a 32-year-old G2P2 who underwent repeat low transverse cesarean at 38+2 weeks. Reports{" "}
                    <mark className="bg-[rgba(176,92,107,0.12)] border-b border-[rgba(176,92,107,0.35)] rounded-[2px] px-0.5">
                      worsening headache rated 7/10
                    </mark>
                    , predominantly frontal, with{" "}
                    <mark className="bg-[rgba(176,92,107,0.12)] border-b border-[rgba(176,92,107,0.35)] rounded-[2px] px-0.5">
                      blurred vision intermittently over past 12 hours
                    </mark>
                    . BP this morning:{" "}
                    <mark className="bg-[rgba(176,92,107,0.12)] border-b border-[rgba(176,92,107,0.35)] rounded-[2px] px-0.5">
                      158/102 mmHg
                    </mark>
                    . Repeat BP 1 hour later:{" "}
                    <mark className="bg-[rgba(176,92,107,0.12)] border-b border-[rgba(176,92,107,0.35)] rounded-[2px] px-0.5">
                      155/99 mmHg
                    </mark>
                    .{" "}
                    <mark className="bg-[rgba(176,92,107,0.12)] border-b border-[rgba(176,92,107,0.35)] rounded-[2px] px-0.5">
                      Urine dipstick: protein 2+
                    </mark>
                    .{" "}
                    <mark className="bg-[rgba(176,92,107,0.12)] border-b border-[rgba(176,92,107,0.35)] rounded-[2px] px-0.5">
                      Platelet count 92 × 10⁹/L
                    </mark>
                    . Currently breastfeeding.
                  </p>
                  <p className="text-[10px] text-[#6B6560] mt-3 pt-3 border-t border-[#C9D3DD]">
                    ↑ Highlighted spans = source evidence cited in each flag below
                  </p>
                </div>
              </div>

              {/* Extracted flag */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#6B6560] uppercase tracking-wide mb-2">
                  Extracted risk flags (awaiting clinician review)
                </p>

                <div className="bg-white border border-[#C9D3DD] rounded-[3px] p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-orange-200 bg-orange-50 text-orange-700 px-2 py-0.5 text-xs font-medium shrink-0 mt-0.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />High
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#1E1E1E] leading-snug">
                        Possible postpartum preeclampsia
                      </p>
                      <p className="text-xs text-[#6B6560] mt-0.5">Possible preeclampsia signal</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#3D3835] leading-relaxed">
                    Two BP readings ≥150/100 (158/102, 155/99), proteinuria 2+, frontal headache, blurred vision, and platelets 92 × 10⁹/L meet ACOG PB222 criteria for preeclampsia with severe features - even without severe-range BP (≥160/110). Full evaluation warranted.
                  </p>
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-semibold text-[#6B6560] uppercase tracking-wide">Source evidence</p>
                    {[
                      { type: "Vital", text: "BP 158/102 → above ACOG treatment threshold ≥150/100" },
                      { type: "Vital", text: "BP 155/99 post-labetalol → inadequate response" },
                      { type: "Lab", text: "Urine protein 2+ dipstick → formal quantification pending" },
                      { type: "Lab", text: "Platelets 92 × 10⁹/L → below 100 (ACOG severe-features criterion)" },
                      { type: "Note", text: '"worsening headache 7/10, blurred vision" → CNS criteria' },
                    ].map((ev) => (
                      <div key={ev.text} className="flex gap-2 items-start">
                        <span className="text-[10px] font-medium text-[#6B6560] w-10 shrink-0 mt-0.5">{ev.type}</span>
                        <span className="text-xs text-[#3D3835]">{ev.text}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-1 border-t border-[#C9D3DD]">
                    <p className="text-[10px] text-[#6B6560] mb-2">
                      Guideline basis: ACOG PB222 (2020) · NICE NG133 (2019) · RCOG GTG10a (2022)
                    </p>
                    <div className="flex gap-2">
                      <button className="text-xs font-medium border border-emerald-200 text-emerald-700 rounded-[3px] px-2.5 py-1 bg-emerald-50 cursor-default">
                        Confirm
                      </button>
                      <button className="text-xs font-medium border border-[#C9D3DD] text-[#6B6560] rounded-[3px] px-2.5 py-1 cursor-default">
                        Needs info
                      </button>
                      <button className="text-xs font-medium border border-[#C9D3DD] text-[#6B6560] rounded-[3px] px-2.5 py-1 cursor-default">
                        Dismiss
                      </button>
                      <span className="ml-auto text-[10px] text-[#6B6560] self-center">87% signal confidence</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-[#C9D3DD] rounded-[3px] p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-amber-200 bg-amber-50 text-amber-700 px-2 py-0.5 text-xs font-medium">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Moderate
                    </span>
                    <p className="text-sm font-semibold text-[#1E1E1E]">Oxycodone prescribed - breastfeeding patient, POD5</p>
                  </div>
                  <p className="text-xs text-[#6B6560] leading-relaxed">
                    Oxycodone transfers to breast milk (M/P ratio 3.4, LactMed). At POD5 with ibuprofen 600mg q6h already prescribed, review whether opioid is still clinically required. ACOG analgesic ladder supports non-opioid-first by POD3–5 post-caesarean.
                  </p>
                </div>

                <Link
                  href="/demo"
                  className="flex items-center justify-between p-3 border border-dashed border-[#B05C6B]/40 rounded-[3px] text-sm text-[#B05C6B] hover:bg-[rgba(176,92,107,0.04)] transition-colors group"
                >
                  <span>Explore this case in the live demo</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Focus areas ── */}
        <section id="focus" className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <p className="text-[11px] font-sans font-semibold text-[#B05C6B] tracking-[0.2em] uppercase mb-3">
                Clinical scope
              </p>
              <h2 className="font-serif text-[2rem] text-[#1E1E1E] mb-3 leading-tight">
                Initial focus:<br />postpartum risk
              </h2>
              <p className="text-sm text-[#6B6560] mb-8 leading-relaxed">
                Materna is built around the postpartum period - where evidence gaps, discharge pressure, and clinical complexity intersect. These are the areas with the clearest evidence base and the highest preventable-harm burden.
              </p>
              <ul className="space-y-3">
                {[
                  { label: "Postpartum hypertension and preeclampsia signals", desc: "BP trend analysis, proteinuria, symptom correlation" },
                  { label: "Infection and endometritis warning signs", desc: "Fever, leukocytosis, wound assessment, lochia changes" },
                  { label: "Haemorrhage-related concerns and anaemia", desc: "Hb trends, urine output, iron supplementation gaps" },
                  { label: "Medication safety in postpartum context", desc: "Drug interactions, breastfeeding safety, opioid review" },
                  { label: "Follow-up gaps after discharge", desc: "Missed appointments, unresolved labs, no care plan" },
                ].map((item) => (
                  <li key={item.label} className="flex gap-3 items-start">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B05C6B] mt-2 shrink-0" />
                    <div>
                      <p className="text-sm text-[#1E1E1E] font-medium">{item.label}</p>
                      <p className="text-xs text-[#6B6560] mt-0.5">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              {/* Who uses it */}
              <p className="text-[11px] font-sans font-semibold text-[#B05C6B] tracking-[0.2em] uppercase mb-3">
                Who it&rsquo;s for
              </p>
              {[
                {
                  role: "Obstetricians & MFM",
                  desc: "Systematic risk review for complex postpartum cases. Flag signals before they escalate.",
                },
                {
                  role: "Certified Nurse-Midwives",
                  desc: "Structured medication and infection review. Structured follow-up task tracking.",
                },
                {
                  role: "Postpartum care teams",
                  desc: "Handover support. Audit trail of what was reviewed and by whom.",
                },
                {
                  role: "Clinical governance",
                  desc: "Aggregate flag data. Missed-care signal tracking across the service.",
                },
              ].map((item) => (
                <div key={item.role} className="p-4 border border-[#C9D3DD] bg-[#FAF7F3] rounded-[3px]">
                  <p className="text-sm font-semibold text-[#1E1E1E] mb-1">{item.role}</p>
                  <p className="text-xs text-[#6B6560] leading-relaxed">{item.desc}</p>
                </div>
              ))}

              {/* Important notice */}
              <div className="p-4 border border-[#C9D3DD] bg-[#FAF7F3] rounded-[3px]">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6560] mb-2">
                  Clinical governance notice
                </p>
                <p className="text-xs text-[#3D3835] leading-relaxed">
                  Materna is a clinical decision support tool. It does not diagnose, prescribe, or replace the judgment of qualified healthcare professionals. All AI outputs require qualified review before any clinical action is taken.
                </p>
                <p className="text-xs text-[#6B6560] mt-2 leading-relaxed">
                  For validated clinical guidelines, refer to your institution&apos;s protocols and relevant national guidance (NICE, ACOG, RCOG).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA band ── */}
        <div className="border-t border-[#C9D3DD] bg-[#2A2422]">
          <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-serif text-2xl text-white mb-1">
                See Materna in action
              </h2>
              <p className="text-sm text-white/55">
                Explore the full clinical portal with demo cases - no sign-up required.
              </p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 bg-[#B05C6B] text-white text-sm font-medium rounded-[3px] px-5 py-2.5 hover:bg-[#9a4a59] transition-colors"
              >
                Open demo portal
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 border border-white/25 text-white/80 text-sm font-medium rounded-[3px] px-5 py-2.5 hover:bg-white/10 transition-colors"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="bg-[#2A2422] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="grid sm:grid-cols-3 gap-6 mb-8">
            <div>
              <div className="flex items-baseline gap-1.5 mb-2">
                <span className="font-serif text-base text-white">Materna</span>
                <span className="text-[9px] text-white/40 font-sans font-semibold tracking-[0.2em] uppercase">Clinical</span>
              </div>
              <p className="text-xs text-white/40 leading-relaxed">
                A sister product of{" "}
                <a
                  href="https://femhealth.science"
                  className="underline underline-offset-2 hover:text-white/65 transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  FemHealth.science
                </a>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/35 mb-2">Product</p>
              <ul className="space-y-1.5">
                {[
                  { label: "Demo portal", href: "/demo" },
                  { label: "Sign in", href: "/login" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-xs text-white/45 hover:text-white/75 transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/35 mb-2">Docs</p>
              <ul className="space-y-1.5">
                <li>
                  <a
                    href={`${DOCS_BASE}/RISK_TAXONOMY.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-white/45 hover:text-white/80 underline underline-offset-2"
                  >
                    Risk taxonomy
                  </a>
                </li>
                <li>
                  <a
                    href={`${DOCS_BASE}/AI_PROMPTS.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-white/45 hover:text-white/80 underline underline-offset-2"
                  >
                    AI extraction
                  </a>
                </li>
                <li>
                  <a
                    href={`${DOCS_BASE}/ARCHITECTURE.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-white/45 hover:text-white/80 underline underline-offset-2"
                  >
                    Architecture &amp; data boundaries
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-white/10">
            <p className="text-xs text-white/25 leading-relaxed max-w-2xl">
              Clinical decision support only. Does not constitute medical advice. For use by qualified healthcare professionals within appropriate clinical governance frameworks. Materna has not been validated as a medical device. Your organisation is responsible for ensuring appropriate governance before use in patient care settings.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function LandingPage() {
  return <LandingContent />;
}
