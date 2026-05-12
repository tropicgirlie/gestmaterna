# Materna Design System

## Relationship to FemHealth.science

Materna is a sister product of FemHealth.science. The visual language shares:
- The warm ivory background palette
- The muted rose accent
- The editorial serif/sans type pairing
- The research-grade, trustworthy aesthetic

Materna diverges in density and information hierarchy — it is a clinical tool, not a content site. Layouts are denser, typography is smaller, and the overall tone is functional rather than editorial.

---

## Colour palette

| Token | Hex | Usage |
|---|---|---|
| `--background` / `bg-materna-bg` | `#F5F1EB` | Page background — warm ivory |
| `--foreground` | `#1E1E1E` | Primary text — near black |
| `--primary` / `text-materna-rose` | `#B05C6B` | Accent — muted rose/dusky red |
| `--border` / `border-materna-line` | `#C9D3DD` | UI borders — cool soft gray |
| `--muted` / `bg-materna-surface` | `#D8D2C8` | Neutral surface — warm light gray |
| `bg-materna-dark` | `#2A2422` | Dark band — sidebar, footer |
| `bg-materna-paper` | `#FAF7F3` | Card/panel surface |
| `bg-materna-ink` | `#1E1E1E` | Primary text |

### Risk severity colours

| Severity | Background | Text | Border |
|---|---|---|---|
| Critical | `red-50` | `red-700` | `red-200` |
| High | `orange-50` | `orange-700` | `orange-200` |
| Moderate | `amber-50` | `amber-700` | `amber-200` |
| Low | `green-50` | `green-700` | `green-200` |
| Info | `blue-50` | `blue-700` | `blue-200` |

Risk colours use warm, medical-grade tones — not loud alarm colours.

---

## Typography

| Scale | Font | Usage |
|---|---|---|
| Display / h1–h3 | DM Serif Display | Page titles, case headings |
| Body / h4–h6 | Inter | Body text, labels, data |
| Monospace | IBM Plex Mono (system fallback) | Clinical note display |

**Type scale (custom — editorial density):**

| Name | Size | Line height |
|---|---|---|
| 2xs | 10px | 16px |
| xs | 12px | 18px |
| sm | 13px | 20px |
| base | 15px | 25.6px |
| lg | 17px | 28px |
| xl | 19px | 30px |
| 2xl | 22px | 32px |
| 3xl | 28px | 36px |
| 4xl | 34px | 44px |

Body text is `15px / 1.6` — legible at clinical monitor distances.

---

## Spacing

Tailwind's default scale is used. Key increments:
- `2` (8px) — tight component internal spacing
- `3` (12px) — standard component padding
- `4` (16px) — section padding
- `5` (20px) — page padding
- `6` (24px) — section separation

---

## Border radius

`--radius: 0.25rem` (4px) — very subtle rounding. Clinical tools should feel structured and rectilinear, not bubbly.

---

## Component principles

1. **No decorative borders** — borders exist to separate content, not decorate it
2. **Cards are panels** — use `bg-card` with `border-materna-border` and `shadow-card`
3. **Labels above inputs, not floating** — accessibility and clinical clarity
4. **Dense but not cramped** — `gap-3` / `gap-4` for most grid layouts
5. **Icons are informational** — use sparingly; each icon should carry meaning

---

## Motion rules

All transitions use Framer Motion or Tailwind `transition-*`.

| Pattern | Duration | Easing |
|---|---|---|
| Fade in | 200–300ms | ease-out |
| Panel expand | 200ms | easeInOut |
| Slide-up toast | 250ms | ease-out |
| Page transition | None (instant) | — |

**Reduced motion:** All animations are disabled via `@media (prefers-reduced-motion: reduce)` in `globals.css`.

---

## Anti-patterns to avoid

- **No glowing blobs or gradient orbs**
- **No purple gradients**
- **No over-rounded ("bubbly") cards** — `rounded-sm` only
- **No generic AI dashboard visuals** (neural network graphics, circuits, etc.)
- **No pink branding** — the rose accent is muted and clinical
- **No full-bleed hero videos or animations**
- **No confetti or celebration animations**
- **No "AI magic" language** in copy — describe function, not mystique
- **No lorem ipsum** — placeholder copy must be contextually appropriate
- **No high-contrast dark mode** — clinical environments need consistent light display
- **No floating action buttons** — actions belong in context

---

## Accessibility

- All interactive elements have `:focus-visible` ring using `ring-ring`
- Colour is never the only means of conveying information (badges have text labels)
- Risk badges include a text label alongside the colour
- Evidence type icons have `aria-hidden="true"` — meaning carried by text
- Loading states use `role="status"` and `aria-live="polite"`
- Form labels are always visible (not placeholder-only)
- Audit trail is an `<ol>` with `aria-label`
