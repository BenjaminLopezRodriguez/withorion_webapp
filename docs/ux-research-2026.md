# Orion — UX Research 2026

Research pass conducted 2026-08-02, before the interaction/visual refinement of the
existing Orion T3 application. Sources are current official product surfaces plus
2026 pattern literature; nothing here is copied pixel-for-pixel. The output is a set
of **decisions Orion adopts**, each traced to an observation.

Orion's users are nontechnical small-business owners making decisions with real
consequences — who can spend money, who runs the shop, what happens if the owner is
gone. The reference set was chosen because each product solves one part of that
problem better than a generic SaaS dashboard does.

---

## 1. Ramp — information → recommended action

**Observed.** Ramp's surface leads with *savings*, not spend. The framing is
proactive control rather than reactive reporting: out-of-policy spend is blocked
before it happens, the system "flags exceptions only," and AI agents handle routine
work while surfacing only items needing human judgment. Automation is positioned as
transparent and auditable — decisions are explainable, and it "never takes
money-moving actions without human confirmation." Dashboards surface duplicate
subscriptions, overspend, unused licenses, savings opportunities: each a *finding
with an action attached*, not a chart.

**Decisions for Orion.**

- **R1 — Lead with the recommendation, not the number.** The Operations page opens
  with the single question the owner came for ("could this business run without me
  today?") plus the top-ranked next actions. Metrics are supporting evidence, placed
  after.
- **R2 — Exception-first.** Quiet state is the success state. Rows that need nothing
  should not compete for attention; only exceptions get color, weight, or a badge.
- **R3 — Every risk carries one primary action.** A risk with no action is a
  complaint. `RiskAlert` already ends in an action label — that action becomes a real
  affordance with an owner and an ETA, not a ghost button.
- **R4 — Never move money or authority without human confirmation,** and say so in
  the interface where automation is configured.

## 2. Brex — authority, approvals, limits, controls

**Observed.** Language is *"control spend before it happens"*; limits and budgets are
"auto-enforced." Authorization is tiered and explicit (vendor-specific cards,
per-transaction limits, procurement approval built into the payment path). Controls
are framed as empowering — they let someone act safely — rather than as restrictions.
Real-time adjustment ("track and adjust in real time") is presented as part of the
control, not a separate admin screen.

**Decisions for Orion.**

- **B1 — Permissions are stated as capability plus ceiling,** never as a bare toggle.
  "Can approve expenses **up to $2,500**" beats a switch labeled "Approve expenses."
- **B2 — Grants are scoped in time.** Every delegation shows *who*, *what*, *how
  much*, *until when*. The permission matrix reads as a grant certificate, not a
  settings grid.
- **B3 — Framing is enabling, not restrictive.** Copy says "Maya can keep the shop
  running" before it says what she cannot do.
- **B4 — Authority changes are reversible in one click** and always visible from the
  page where they were granted.

## 3. Blacksmith — operational performance, anomalies, bottlenecks

**Observed.** A Console framing rather than a "dashboard": comparative metrics
against a baseline (job time, cost per job, volume), with the stated jobs being
"spot failing and slow jobs," find "misconfigurations," and "fix performance
regressions." Observability is framed as *identification* — comparison to a baseline,
then a jump to the specific failing artifact with inline context delivered where the
work happens (PR comments), not in a separate console.

**Decisions for Orion.**

- **K1 — Every metric needs a baseline.** A number without a comparison ("14 open
  tasks") is noise. Orion shows delta plus the reference period on every metric.
- **K2 — Anomaly, not average.** Surface the shift that broke pattern, the vendor
  that slipped, the coverage gap — not a tidy average that hides both.
- **K3 — Drill from finding to artifact in one step.** A risk links to the specific
  scenario, partner, or checklist item that resolves it.

## 4. Linear — density, keyboard, command menu, hierarchy

**Observed.** The command palette is effectively the product: ⌘K reaches every
action — search, navigate, change status, assign — with arrow-key traversal, Enter to
execute, and fuzzy matching that tolerates typos and partial input. High information
density (a single row carrying title, status, priority, assignee, labels, project,
cycle) stays legible through a strict 4px spacing grid, near-black neutral tokens,
and ~13px UI type. In 2026 a command palette is a baseline expectation in any product
with more than a handful of features.

**Caveat Orion must respect:** Linear's keyboard-first extremity works because its
users already live in editors and terminals. Orion's owner does not. Orion takes
Linear's *rigor* — one grid, one type scale, one palette that actually executes
things — while keeping every action reachable by pointer with a visible label.

**Decisions for Orion.**

- **L1 — A real command palette.** ⌘K currently opens a four-link dialog. It becomes
  a genuine palette: fuzzy search across partners, scenarios, permissions, settings,
  and *actions* ("Assign backup operator", "Start a leave"), keyboard-traversable,
  with plain-language names an owner would actually type.
- **L2 — 4px spacing grid, enforced.** Component padding snaps to the grid; no
  one-off margins.
- **L3 — Hierarchy through weight and space, not boxes.** Fewer nested cards; card
  borders reserved for genuinely separable objects.
- **L4 — Keyboard is an accelerator, never the only path.** Shortcuts are discoverable
  from the palette, never required.

## 5. Stripe & Mercury — trust around sensitive actions

**Observed (Stripe).** The Console asks for confirmation before consequential
actions. Form patterns are engineered for money movement: explicit confirmation
states and irreversible-action affordances. The empty- and error-state catalog is
among the most thorough in fintech — every flow assumes the operation can fail.
Tables are tuned for reconciliation: sticky columns, async filters, exportable views.

**Observed (Mercury).** Granular permissions are the headline trust mechanism —
"decide who can view, move, or debit funds — with approval flows, locks, and
permissions that keep you fully in control." Trust is also built by *visibility*:
"all available funds and money in and out, in one snapshot" reduces uncertainty
*before* the transaction. Language stays calm and affirmative; institutional backing
is stated plainly rather than dramatized.

**Decisions for Orion.**

- **S1 — Consequential actions require typed or explicit confirmation,** and the
  dialog states the blast radius in plain words: what changes, who is affected, how to
  undo it.
- **S2 — Show state before the action, not after.** Before activating a continuity
  scenario, show exactly what will be true when it is live — permissions granted,
  people notified, money limits applied.
- **S3 — Failure is a first-class state.** Every flow has a designed error and empty
  state; nothing renders a blank region.
- **S4 — Calm, affirmative language.** No alarm typography for routine states. Red is
  reserved for genuine danger and destructive confirmations.
- **S5 — Auditability is visible, not buried.** Every authority change writes a
  timeline entry the owner can read in ordinary English.

## 6. OpenAI & Anthropic — typography, whitespace, restraint

**Observed.** Anthropic: slate ink on ivory cream, no gradients, monochrome
restraint, a serif reading face that reads like a printed essay, muted accent swatches
used sparingly on research and dashboard sub-pages, generous section padding.
OpenAI: near-monochrome, deep neutral base, generous whitespace, editorial
typography, sparse accent use, soft radii, and a deliberate avoidance of ornamental
motion, heavy shadows, and oversized decorative cards. Both keep display typography
for editorial hierarchy while product controls stay in the sans system.

**Decisions for Orion.**

- **A1 — One accent, used rarely.** Teal marks the primary path and nothing else.
  Status color (success/warning/danger) is semantic and never decorative.
- **A2 — Whitespace is the hierarchy.** Section rhythm and generous padding replace
  border-and-shadow separation.
- **A3 — Editorial voice at the top of a page, product voice below.** Page headers may
  carry a sentence a person would say out loud; controls stay terse and literal.
- **A4 — No ornament.** No gradients, no heavy shadows, no decorative motion. Motion
  exists only to explain a state change, and respects `prefers-reduced-motion`.

## 7. Vercel — deploy-shaped state and dark/light parity

**Observed.** The 2026 consensus dashboard shape shared by Linear, Stripe, Grafana,
and Vercel: ~256px sidebar, 4–6 KPI cards, a 12-column content grid, skeleton loading
states, and both color themes shipped from day one. Vercel's distinguishing pattern is
state-per-object with a canonical status vocabulary and a log/timeline you can read
top-to-bottom to reconstruct what happened.

**Decisions for Orion.**

- **V1 — A canonical status vocabulary,** used identically everywhere: `Ready`,
  `Needs attention`, `At risk`, `Not configured`, `Active`. One badge component, one
  set of words. No synonyms.
- **V2 — Skeletons, not spinners,** on every route (`loading.tsx` files already
  exist — they render the real layout's shape).
- **V3 — Ship both themes as equals.** Dark mode is not an afterthought; contrast is
  verified in both.

---

## 8. 2026 pattern research — cross-cutting

### AI-assisted workflows
The 2026 trend is not "AI UI" — it is AI-assisted workflows that shorten cycles
without lowering quality. Over 60% of analytics workflows now use AI assistance to
guide decisions. Enterprise patterns settled on: predictive modeling, conversational
interfaces, **explainability layers**, personalization logic, adaptive visualization,
and feedback loops.

> **Orion:** AI proposes, the owner disposes. Anything Orion infers (a readiness
> score, a partner match, a risk ranking) is labeled as a suggestion, is explainable
> in one click, and is editable.

### Explainable scoring
The named failure mode is the **"raw probability dump"** — shipping confidence
numbers without context. Users do not need model architecture or probabilities; they
need plain-language explanations and contextual hints. Progressive disclosure resolves
the tension between transparency and overwhelm.

> **Orion:** `readinessScore` and `compatibilityScore` must never appear as bare
> numbers. Each carries (a) a one-line plain reason, (b) an expandable breakdown of
> contributing factors, (c) the single action that most improves it. "72% ready —
> weekend coverage is the gap. Assign a backup for Saturdays to reach 84%."

### Command palettes
Standard expectation for any product with more than ~10 features. Arrow-key
navigation, Enter to execute, fuzzy matching with typo tolerance.

> **Orion:** see L1. Owner-language entries, not developer-language.

### Natural-language filtering
Natural language input is replacing click-through wizards; users describe what they
want rather than assembling filters.

> **Orion:** the partners browser accepts plain phrases ("someone who can cover
> weekends near me") mapped onto the existing structured filters, with the resulting
> filter chips shown so the owner can see and correct the interpretation. Never a
> black box.

### Contextual recommendations
Suggestions should appear based on what the user is doing now, not from a
predetermined script.

> **Orion:** recommendations are attached to the object they concern (a scenario, a
> partner, a permission) rather than pooled in a generic "Insights" panel.

### Risk communication
Risk is ranked by consequence, communicated in plain language, and paired with the
action that reduces it. Progressive disclosure carries the detail.

> **Orion:** severity ordering already exists; the missing half is *consequence*.
> Each risk states what breaks if it is ignored, in the owner's terms ("no one can
> open Saturday"), not in system terms.

### Responsive dashboards
Dashboard accessibility is a cognitive-load problem: every element either supports the
current decision or is removed. Secondary data lives behind a deliberate interaction.

> **Orion:** mobile is not a shrunken desktop. On small screens the page renders the
> score, the top three actions, and the timeline; everything else collapses.

### Empty states
Stripe's catalog is the benchmark: every flow assumes the operation can fail, and
every empty region is designed.

> **Orion:** three distinct kinds, never conflated — **first-run** (nothing set up
> yet → one primary action), **all-clear** (nothing wrong → affirmative, calm), and
> **filtered-empty** (search matched nothing → clear the filter). The current
> `EmptyState` handles one shape; it needs the affirmative variant so "no open risks"
> reads as good news rather than as missing data.

### First-run onboarding
Adaptive checklists that reorder, add, and remove steps based on what the user has
already discovered organically; steps completed by exploration are checked off
automatically; skipped steps resurface contextually later.

> **Orion:** the continuity checklist *is* the onboarding. It is derived from actual
> state, not from a tutorial script — documenting payroll checks its own box. No modal
> product tour.

### Accessibility (WCAG 2.2)
Priority criteria for 2026: focus appearance, focus not obscured, dragging movements,
**target size (24×24 minimum)**, redundant entry, accessible authentication.
Component libraries ship keyboard behavior, focus states, and error patterns by
default.

> **Orion:** the global `:focus-visible` ring is already in `globals.css` and stays.
> Additional floor: all interactive targets ≥24px (icon buttons currently sit at 32px
> — compliant, keep), sticky header must not obscure focused elements, no
> drag-only interactions, no re-entry of information the owner already provided.

---

## 9. Synthesis — what makes Orion *Orion*

Everything above is table stakes. The distinctive position comes from a fact none of
the reference products face: **Orion's core object is the owner's absence.** The
product is a plan for a moment that has not happened yet and that the owner does not
want to think about.

Three consequences that shape the design:

1. **A rehearsal model, not a settings model.** The strongest differentiating
   interaction is a *dry run*: "show me exactly what happens if I'm gone Tuesday."
   Configuration screens produce anxiety; a preview of a working outcome produces
   confidence. Continuity scenarios should be previewable — render the resulting
   world state (who is notified, what Maya can do, what the spend ceiling is) before
   anything is armed.

2. **Readiness is the product's one number.** It plays the role Ramp gives savings.
   It must be explainable, movable, and always paired with the next action that raises
   it.

3. **The tone is preparedness, not catastrophe.** These are scenarios about illness,
   burnout, incapacity, and succession. The interface must be matter-of-fact and calm
   — closer to a will being drafted with a competent professional than to a security
   alert. No skulls, no red banners for planning states, no urgency theater. Red is
   reserved for genuinely destructive confirmations.

---

## 10. Applied checklist

| # | Change | Source |
|---|--------|--------|
| 1 | Operations opens with readiness + ranked next actions; metrics move below | R1, K1 |
| 2 | Readiness score gains plain reason, breakdown, and "+N if you…" next action | Explainable scoring |
| 3 | Risks state consequence in owner language and carry a real primary action | R3, Risk comms |
| 4 | Canonical status vocabulary, one badge component, no synonyms | V1 |
| 5 | ⌘K becomes a real fuzzy palette over pages, partners, scenarios, and actions | L1 |
| 6 | Permission matrix reads as scoped grants: who / what / ceiling / until when | B1, B2 |
| 7 | Scenario preview ("dry run") before arming anything | Synthesis 1 |
| 8 | Consequential actions get explicit confirmation stating blast radius + undo | S1 |
| 9 | Affirmative empty state variant; three distinct empty kinds | Empty states |
| 10 | Restraint pass: fewer nested cards, one accent, 4px grid, no ornament | A1–A4, L2, L3 |
| 11 | Mobile priority order: score → actions → timeline; rest collapses | Responsive |
| 12 | WCAG 2.2 floor: target size, focus not obscured, no redundant entry | Accessibility |

---

## Sources

Direct product observation: [Ramp](https://ramp.com/), [Brex](https://www.brex.com/),
[Blacksmith](https://www.blacksmith.sh/), [Mercury](https://mercury.com/),
[Linear Method](https://linear.app/method).

Pattern research:
[AI design patterns for enterprise dashboards](https://www.aufaitux.com/blog/ai-design-patterns-enterprise-dashboards/) ·
[UX patterns for AI confidence scores and risk alerts](https://medium.com/@vamsiparasar1992/ux-patterns-for-ai-confidence-scores-and-risk-alerts-e8624e34cfd9) ·
[UX for AI compliance and regulatory UX](https://markswebb.com/insights/ux-for-ai-compliance-regulatory-ux/) ·
[Dashboard design trends 2026](https://fuselabcreative.com/top-dashboard-design-trends-2025/) ·
[Fintech dashboard design patterns](https://www.themasterly.com/blog/fintech-dashboard-design-guide) ·
[SaaS dashboard examples 2026](https://www.925studios.co/blog/saas-dashboard-design-examples-2026) ·
[Linear design breakdown](https://www.925studios.co/blog/linear-design-breakdown-saas-ui-2026) ·
[Command palette UI patterns](https://mobbin.com/glossary/command-palette) ·
[Stripe design system breakdown](https://www.designsystems.one/design-systems/stripe-design) ·
[Anthropic design tokens](https://www.design-extractor.com/gallery/anthropic) ·
[OpenAI design system](https://open-design.ai/plugins/design-system-openai/) ·
[SaaS onboarding flows 2026](https://www.saasui.design/blog/saas-onboarding-flows-that-actually-convert-2026) ·
[WCAG 2.2 enterprise requirements 2026](https://almcorp.com/blog/wcag-2-2-enterprise-web-accessibility-requirements-2026/)
