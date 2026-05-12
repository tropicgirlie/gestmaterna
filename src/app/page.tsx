import Link from "next/link";
import { ArrowRight, ShieldCheck, ClipboardList, AlertTriangle, Eye } from "lucide-react";

// ─────────────────────────────────────────────────────────────
// Landing page — editorial, credibility-first
// No consumer-facing language. Clinician audience only.
// ─────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-materna-bg flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-materna-border bg-materna-bg/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl text-foreground tracking-tight">Materna</span>
            <span className="text-[10px] text-muted-foreground font-sans font-medium tracking-widest uppercase">
              Clinical
            </span>
          </div>
          <Link
            href="/login"
            className="text-sm font-medium text-foreground border border-materna-border rounded-sm px-4 py-1.5 hover:bg-materna-surface transition-colors"
          >
            Sign in
          </Link>
        </div>
      </nav>

      <main>
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-6 pt-16 pb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-materna-rose uppercase tracking-widest mb-4">
              Maternal Safety · Clinical Decision Support
            </p>
            <h1 className="font-serif text-4xl text-foreground leading-tight mb-5">
              Chart review support for{" "}
              <em className="not-italic text-materna-rose">postpartum risk</em>
            </h1>
            <p className="text-base text-foreground/70 leading-relaxed mb-2 max-w-xl">
              Materna helps clinical teams review maternal and postpartum cases more
              systematically — surfacing risk signals from clinical notes and
              structured data for clinician evaluation.
            </p>
            <p className="text-sm text-muted-foreground mb-8 max-w-xl">
              Designed for obstetricians, midwives, and postpartum care teams.
              Decision support only — all outputs require qualified clinical review.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 bg-materna-dark text-white text-sm font-medium rounded-sm px-5 py-2.5 hover:bg-materna-dark/90 transition-colors"
              >
                Access clinical portal
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 border border-materna-border text-foreground text-sm font-medium rounded-sm px-5 py-2.5 hover:bg-materna-surface transition-colors"
              >
                How it works
              </a>
            </div>
          </div>
        </section>

        {/* Divider band */}
        <div className="w-full border-t border-materna-border bg-materna-surface/40">
          <div className="max-w-5xl mx-auto px-6 py-3 flex flex-wrap gap-6 items-center">
            <span className="text-xs text-muted-foreground">
              For qualified healthcare professionals
            </span>
            <span className="text-materna-border">·</span>
            <span className="text-xs text-muted-foreground">
              Decision support · Not a diagnostic tool
            </span>
            <span className="text-materna-border">·</span>
            <span className="text-xs text-muted-foreground">
              Organisation access required
            </span>
          </div>
        </div>

        {/* Value props */}
        <section
          id="how-it-works"
          className="max-w-5xl mx-auto px-6 py-14"
        >
          <h2 className="font-serif text-2xl text-foreground mb-2">
            Structured review support
          </h2>
          <p className="text-sm text-muted-foreground mb-10 max-w-lg">
            Materna works alongside your clinical workflow — not in place of it.
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ClipboardList,
                title: "Note extraction",
                body: "Submit a clinical note. Key entities — vitals, labs, medications, symptoms — are extracted and structured for review.",
              },
              {
                icon: AlertTriangle,
                title: "Risk signal review",
                body: "Signals are mapped to a constrained maternal risk taxonomy. Each flag shows its source evidence and suggested review actions.",
              },
              {
                icon: Eye,
                title: "Clinician confirmation",
                body: "Every flag awaits clinician confirmation, dismissal, or escalation. AI output and clinical judgment are always tracked separately.",
              },
              {
                icon: ShieldCheck,
                title: "Audit trail",
                body: "All actions are logged — extraction runs, clinician reviews, flag status changes. Supporting accountability and care handover.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-sm border border-materna-border bg-card"
                >
                  <div className="h-8 w-8 rounded-sm bg-materna-surface flex items-center justify-center mb-4">
                    <Icon className="h-4 w-4 text-materna-rose" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold mb-1.5">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Focus areas */}
        <section className="border-t border-materna-border bg-materna-surface/30">
          <div className="max-w-5xl mx-auto px-6 py-14">
            <div className="grid gap-10 md:grid-cols-2">
              <div>
                <h2 className="font-serif text-2xl text-foreground mb-3">
                  Initial focus areas
                </h2>
                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                  Materna is currently built around postpartum and maternal risk —
                  the period where clinical gaps are most consequential.
                </p>
                <ul className="space-y-2.5">
                  {[
                    "Postpartum hypertension and preeclampsia signals",
                    "Infection and endometritis warning signs",
                    "Haemorrhage-related concerns and anaemia",
                    "Medication safety in postpartum and breastfeeding context",
                    "Follow-up gaps after discharge",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5 items-start text-sm">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-materna-rose mt-2 shrink-0"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5 rounded-sm border border-materna-border bg-card">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                  Important notice
                </p>
                <p className="text-sm leading-relaxed text-foreground mb-3">
                  Materna is a clinical decision support tool. It does not diagnose,
                  prescribe, or replace the judgment of qualified healthcare professionals.
                </p>
                <p className="text-sm leading-relaxed text-foreground mb-3">
                  All AI-generated outputs must be reviewed and confirmed by a
                  qualified clinician before any clinical action is taken.
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  For validated clinical guidelines, refer to your institution&apos;s
                  protocols and relevant national guidance (NICE, ACOG, RCOG, etc.).
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-materna-dark">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-wrap gap-6 items-start justify-between">
          <div>
            <div className="flex items-baseline gap-1.5 mb-1">
              <span className="font-serif text-base text-white">Materna</span>
              <span className="text-[10px] text-white/40 font-sans font-medium tracking-widest uppercase">
                Clinical
              </span>
            </div>
            <p className="text-xs text-white/40">
              A sister product of{" "}
              <a
                href="https://femhealth.science"
                className="underline underline-offset-2 hover:text-white/70 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                FemHealth.science
              </a>
            </p>
          </div>
          <p className="text-xs text-white/30 max-w-xs leading-relaxed">
            Clinical decision support only. Does not constitute medical advice.
            For use by qualified healthcare professionals within appropriate clinical governance frameworks.
          </p>
        </div>
      </footer>
    </div>
  );
}
