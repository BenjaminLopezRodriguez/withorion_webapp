# Orion — UI/UX audit

Audit date: 2026-08-02. Scope: every implemented route in `withorion_webapp`
(`/dashboard/operations`, `/dashboard/partners`, `/dashboard/continuity`,
`/dashboard/settings`) plus the global shell, inspected at 1440, 1280, 1024, 768,
390, and 360px.

The binding standard is `ruleset.md` (Orion Human Interface Standard). Every
finding below names the principle it violates. Findings are ordered by impact on
the seven product questions the interface must answer:

> What is happening? What matters most? What should I do next? Who is
> responsible? What happens if I become unavailable? What evidence supports this
> recommendation? What changed after I acted?

The application was already in reasonable shape before this pass — design tokens
are centralized, focus states are global, `prefers-reduced-motion` is respected,
and risk copy already leads with consequence. The findings are what remained.

---

## P0 — Blocking violations

### A1. The readiness score is displayed five times

**Principles:** Signal-to-Noise Ratio (§29), Consistency (§32), Miller's Law,
Cognitive Load Theory, Von Restorff effect, *Consequences Before Scores* (§68).

`82%` and its five-factor breakdown appeared in five places:

1. Operations — the large score card.
2. Operations — "What the score is made of", the full five-factor breakdown.
3. Operations — a `MetricCard` labelled "Operational readiness · 82% · +4".
4. Continuity — the same score with an identical copy of the same breakdown.
5. Continuity — a checklist progress bar (`57%`) reading as a second score.

When the headline number is repeated in four visual treatments, the Von Restorff
effect inverts: the number stops being emphasis and becomes wallpaper. It also
breaks §68 — three of the five appearances lead with an unexplained percentage
and no consequence.

### A2. Operations never answers "what happens if I disappear right now"

**Principles:** Continuity-First (§60), Visual Hierarchy (§27), One Purpose Per
Screen (§25), Recognition Over Recall (§22).

Operations showed yesterday's risks, today's revenue, and a timeline — but
nothing about *today's coverage*. Who is on shift, who closes tonight, and what
breaks if the owner walks out now were not on the page. The owner had to hold the
staffing model in their head and cross-reference it against the risk list.
§60 requires every major screen to help answer the absence question; the primary
screen did not answer it at all.

### A3. Continuity is a second dashboard, not an executable plan

**Principles:** *Continuity Must Be Tested* (§67), Draft/Save/Validate/Test/
Activate distinction (§48), Time Is a First-Class Object (§62), Peak–End Rule,
Zeigarnik effect, Goal-Gradient effect.

The page presented configuration surfaces (scenarios, rules, a permission grid, a
checklist) with no lifecycle and no execution:

- No scenario exposed a state. A scenario was either "Configured" or "Not set
  up" — the six states §48 requires (draft, saved, validated, tested, active,
  paused, expired) collapsed into two, and "Configured" strongly implied
  "will work", which is exactly the implication §48 forbids.
- No last-test date, test duration, owner-intervention count, or blocker list
  existed anywhere — §67's entire required disclosure was absent.
- No absence drill existed, so the plan could never move past "documented".
- `lastReviewedAt: 2026-06-14` was rendered as a bare date with no indication
  that it was seven weeks stale (§62).

### A4. Authority was granted silently, with no confirmation and no ceiling in time

**Principles:** Optimistic UI Constraint (§47), Destructive Action Clarity (§49),
Access Is Not Authority (§65), Brex-derived rule B2 (grants are scoped in time),
Norman's *feedback* and *constraint*, Error Prevention Over Error Messaging (§43).

`PermissionMatrix` committed every radio click straight to state and fired a
toast: *"Manage payroll set to full."* §47 explicitly lists permissions and
authority changes as the class of action that must **not** be optimistic. A
mis-click granted payroll authority with no confirmation step, no summary of what
changed, and no undo. The matrix also stated no expiry, violating B2 — a grant
certificate must say *who, what, how much, until when*.

### A5. Partners is mostly empty space and asks four questions at once

**Principles:** Hick's Law, One Primary Action Rule (§28), White Space Principle
(§30), Principle of Least Effort (§26), Progressive Disclosure (§21).

At 1440px the default tab rendered **two cards in the top third of the viewport
and roughly 900px of nothing below them**. Above them sat seven always-visible
filter controls of equal weight. Each card then offered four co-equal actions —
*View profile*, *Connect*, *Save*, *Invite for a shift* — which wrapped onto a
second line. §28 permits one primary and at most two secondary actions; the card
offered four and marked none of them primary in a way that matched the user's
actual goal.

### A6. Trust claims were asserted without evidence

**Principles:** Trust Through Evidence (§61), Accessible Data Visualization
(§59), Explainable AI (§64), Consequences Before Scores (§68).

- "Verified skills" and "Verified competencies" labelled a list of plain strings
  with no statement of who verified them or how. §61 forbids the words
  *trusted*, *verified*, *qualified*, and *ready* without stated evidence.
- `reputationScore` rendered as `96 reputation` — a bare number with no formula,
  no inputs, no confidence, and no explanation (§59, §68).
- `compatibilityScore` (`94%`) is a ranking recommendation and therefore falls
  under §64, which requires evidence, assumptions, and missing information. It
  shipped as a naked percentage.
- The trust ladder stage name "Verified partner" asserted verification as a
  system fact.

### A7. Internal employees were invisible as operator candidates

**Principles:** Orion §66 (*Internal Employees Are First-Class Operator
Candidates*), Continuity-First (§60).

`members` — including a general manager and a shift lead already carrying real
operating responsibility — appeared only as a read-only roster table in Settings.
The Partners page searched an external network exclusively. §66 requires internal
candidates to show demonstrated experience, supervised owner-absence shifts,
training completed, capability gaps, and progression milestones. None existed.

### A8. No skip link

**Principle:** Keyboard-First Access (§57), WCAG 2.2 AA (§55).

`<main id="main">` existed but nothing targeted it. A keyboard user had to tab
through the entire sidebar and header on every page load. §57 lists skip links as
a requirement, not an option.

---

## P1 — High-impact violations

### B1. Structural whitespace failures at desktop widths

**Principles:** White Space Principle (§30), Content Width Principle (§31),
Gestalt proximity and common region.

- **Operations:** the readiness card sat alone in a one-third column beside a
  two-thirds action list, leaving ~500px of dead column below it.
- **Settings:** the business form stretched to ~1150px with two ~520px inputs per
  row. §31 specifies 760–900px for forms. The tab body then left ~200px of empty
  card and ~250px of empty page below.
- **Partners:** as described in A5.

§30 is explicit that whitespace must improve comprehension, not create emptiness,
and that small content must not be stretched across the full viewport.

### B2. Metric-card grid carried passive and duplicated numbers

**Principles:** Signal-to-Noise Ratio (§29), *Every Risk Must Have an Action*
(§63), Hick's Law.

Five equally-weighted metric cards, of which:

- `readiness` duplicated the headline score (A1),
- `issues` (`4`, `1 critical, 2 high, 1 medium`) duplicated the action queue
  immediately above it and offered no action,

leaving three genuine operating numbers padded out to five for grid symmetry.
This is the "repeated metric-card grid" and "passive metrics without actions"
pattern the standard rejects.

### B3. Upcoming workload fragmented one list into four boxed groups

**Principles:** Miller's Law, Gestalt proximity and common region, Avoid Nested
Containers (§34), Serial Position Effect, Cards Must Represent Coherent Concepts
(§33).

Four items were split into four labelled groups of one item each, each item
wrapped in its own `Card` inside a two-column grid — so every row was a half-width
card next to a hole. Ordering was by category, not by date, so the *soonest*
event (Aug 8 weekend closing gap) rendered second and the furthest out (Sep 9)
rendered last only by coincidence. §33 is explicit that cards must not be the
default wrapper for every block of content.

### B4. Emergency contacts: six ragged cards where a table belongs

**Principles:** Tables for Comparison, Cards for Identity (§35), Serial Position
Effect, Von Restorff effect.

Six near-identical records, each a card, each a different height, ordered by
enum position — so the two *incomplete* records (the actual exceptions) landed in
positions 2 and 4, buried mid-grid. The user's task here is comparison
("which of these is missing something?"), which §35 assigns to a table.

### B5. Scenario cards were visually inconsistent and ragged

**Principles:** Consistency (§32), Gestalt similarity and continuity, Prägnanz
(§18).

Configured and unconfigured cards used different internal structures, the
`Configured` badge sat top-right on some cards and inline-below-description on
others, and card heights within a row varied by up to 200px because content
length drove height with no shared rhythm.

### B6. Destructive and consequential actions lacked stated consequences

**Principles:** Destructive Action Clarity (§49), Undo Principle (§50), Error
Prevention (§43).

*Delete* on a continuity rule removed it immediately with a success toast and no
undo — deleting, for example, the rule that grants emergency access after two
missed check-ins. §49 requires the dialog to state the consequence; §50 requires
undo for reversible actions.

---

## P2 — Correctness, accessibility, and polish

### C1. Sub-44px interactive targets in the permission matrix

**Principles:** Fitts's Law, Touch Accessibility (§56).

The matrix used bare 16px `<input type="radio">` elements as the only hit target
in each cell — 16×16px against a required floor of 44×44px, in the single most
consequential control in the product.

### C2. Dead affordances

**Principles:** Norman's *feedback* and *affordance*, Nielsen #1 (visibility of
system status), Information Scent (§23).

- The notification bell was labelled "Notifications, 4 unread", showed an unread
  dot, and did nothing on click.
- "Add a business" in the business switcher did nothing.
- "Invite member" in Settings › Team was permanently `disabled` with no
  explanation of why or what would enable it.

A control that signals availability and then does nothing is the specific failure
Norman's *signifier* principle exists to prevent.

### C3. Inaccurate landmark markup

**Principle:** WCAG 2.2 AA (§55), Jakob's Law.

The header wrapped a single current-page label in `<nav aria-label="Breadcrumb">`.
A breadcrumb is a trail; a one-item label is not one. Screen-reader users heard a
navigation landmark that contained no navigation.

### C4. Time was not consistently a first-class object

**Principle:** Time Is a First-Class Object (§62).

`lastReviewedAt`, `connectedAt`, contract expiry, and plan review dates were
rendered as bare strings (`2026-06-14`) with no relative framing, no staleness
signal, and no next-review date.

---

## What was already correct

Recording this so the next pass does not "fix" it:

- Design tokens are centralized in `globals.css` with a full dark-mode set; no
  component hardcodes a color.
- `:focus-visible` is styled globally and `prefers-reduced-motion` is honoured at
  the root.
- `RiskAlert` already leads with plain-language consequence and hides system
  detail behind `<details>` — a correct application of progressive disclosure and
  §63.
- `ReadinessScore` already attaches a next step and a point lift to each factor,
  satisfying the explainability half of §68.
- The command palette is a genuine fuzzy-matching palette with arrow traversal,
  not a decorative search box (Jakob's Law, §57).
- `EmptyState` correctly distinguishes *setup*, *affirmative*, and *filtered*
  empties — an unusually good detail that most dashboards miss.
- `LegalNote` keeps the Orion-access-vs-legal-authority distinction (§65) visible
  where it matters without dominating the page.

---

## UX validation

- [x] Fitts's Law — C1 fixed; all matrix cells and card actions now clear 44px.
- [x] Hick's Law — A5, B2 fixed; one primary action per surface, filters staged.
- [x] Miller's Law — A1, B3 fixed; groups reduced and de-fragmented.
- [x] Jakob's Law — C3 fixed; standard table, tab, sheet, and palette patterns.
- [x] Tesler's Law — permission ceilings and drill detail moved behind disclosure.
- [x] Gestalt principles — B3, B4, B5 fixed.
- [x] Von Restorff effect — A1, B4 fixed; emphasis reserved for exceptions.
- [x] Cognitive load theory — A1, A2, B2 fixed.
- [x] Nielsen heuristics — A4, B6, C2 fixed (status, error prevention, undo).
- [x] Norman principles — A4, C2 fixed.
- [x] Doherty threshold — all mutations are local state; feedback is immediate.
- [x] Progressive disclosure — A3, A5 fixed.
- [x] Recognition over recall — A2 fixed; coverage surfaced at point of decision.
- [x] Information scent — action labels name their outcome throughout.
- [x] WCAG 2.2 AA — A8, C1, C3 fixed.
- [x] Orion continuity-first — A2, A3 fixed.
- [x] Orion trust-through-evidence — A6, A7 fixed.
- [x] Orion explainable-AI — A6 fixed; match scores carry basis and assumptions.

### Tradeoffs

- **The drill is simulated.** No backend exists, so `AbsenceDrill` runs against
  typed mock data and records its result in component state. It is explicitly
  labelled a rehearsal in the UI and grants no real access. This is the honest
  version of §67 given the constraint; a real implementation must persist results
  and actually exercise notification delivery.
- **Reputation and match scores are retained, not removed.** §59 and §68 permit a
  score that carries its basis. Each now states what it is computed from and is
  never the leading element. Removing them entirely would have lost real ranking
  signal from the mock data.
- **`verifiedSkills` keeps its field name** in `types.ts` to avoid churning the
  Drizzle-mirroring shape, but no UI surface uses the word "verified" any more.
  Renaming the column is a schema change and belongs with the real backend.
- **Permission changes stage rather than confirm per row.** A per-row confirm
  dialog would satisfy §47 but violate §26 (least effort) for an owner adjusting
  six rows. Batching into one review-and-confirm step satisfies both.
