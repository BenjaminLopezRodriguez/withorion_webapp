# Orion — UI/UX changelog

Pass date: 2026-08-02. Implements the findings in
[`docs/ui-ux-audit.md`](./ui-ux-audit.md). Finding IDs (A1, B3, C1…) refer to
that document.

No architectural changes: the T3 stack, tRPC layer, Drizzle schema, WorkOS auth,
and the typed mock-data boundary in `src/lib/mock-data.ts` are untouched. No new
runtime dependencies were added. Strict TypeScript throughout; no `any`.

---

## Files changed

### New

| File | Purpose |
| --- | --- |
| `src/components/orion/business-status.tsx` | The single dominant status module on Operations — consequence, then score, then today's coverage (A1, A2). |
| `src/components/orion/absence-drill.tsx` | Five-stage rehearsal (trigger → confirmation → activation → access → review) that makes the continuity plan executable and testable (A3). |
| `src/components/orion/bench-row.tsx` | One row shape for anyone who could cover the owner, internal or external (A5, A7). |
| `src/lib/text.check.ts` | Self-check for `lowerFirst`, the helper added to fix a proper-noun copy bug. |
| `docs/ui-ux-audit.md` | The audit. |
| `docs/ui-ux-changelog.md` | This file. |

### Modified

| File | Change |
| --- | --- |
| `src/lib/types.ts` | Added `PlanState` + labels + plain-language meanings, `DrillResult`, `CoverageSlot`, `OperatorTrack`; extended `ContinuityScenario` (state, spendLimit, lastTestedAt, nextReviewAt, blockers), `ContinuityPlan.autonomyDays`, `UpcomingItem.at`, `PartnerProfile.reputationBasis` / `compatibilityBasis` / `compatibilityUnknowns`, `BusinessMember.operatorTrack`. Relabelled the trust ladder. |
| `src/lib/mock-data.ts` | Added `coverageToday`, `drillHistory`, operator tracks for the GM and shift lead, score bases for every partner, scenario lifecycle data. Removed the two redundant metrics. Fixed a data inconsistency (`automationStatus` claimed 3 active triggers; there are 2). |
| `src/lib/utils.ts` | Added `lowerFirst` and consolidated `initials` (was duplicated in three components). |
| `src/app/(dashboard)/layout.tsx` | Skip link; the inner `<main>` became a `<div>` (two nested `main` landmarks was invalid). |
| `src/app/(dashboard)/dashboard/operations/page.tsx` | Restructured around `BusinessStatus`; risk queue to two columns; breakdown to two columns; metrics 5 → 3; upcoming reworked into one date-ordered list; activity paired beside it. Added page `metadata`. |
| `src/app/(dashboard)/dashboard/continuity/page.tsx` | Replaced the duplicated readiness module with a plan-status module and the drill; contacts card grid → table, exceptions first; added page `metadata`. |
| `src/app/(dashboard)/dashboard/partners/page.tsx` | Passes `members` so internal candidates appear. |
| `src/components/orion/partners-browser.tsx` | New "Your bench" default tab; filters reduced from seven always-on to two plus a "More filters" drawer; connect gained undo. |
| `src/components/orion/partner-card.tsx` | Four co-equal buttons → one primary plus an overflow menu; trust ladder added; fit score now carries its basis and its unknowns. |
| `src/components/orion/partner-profile.tsx` | Scores restated with basis and limits; "Verified competencies" → "Demonstrated on N assignments"; added the AI-boundary statement. |
| `src/components/orion/permission-matrix.tsx` | Rewritten: staged edits, scope header, review-and-confirm dialog, undo, full-cell hit targets. |
| `src/components/orion/continuity-scenario-card.tsx` | One consistent structure across all states; lifecycle badge, spend ceiling, blockers, tested/review dates. |
| `src/components/orion/continuity-rule-builder.tsx` | Delete now goes through a consequence-stating dialog with undo; 44px checkbox rows. |
| `src/components/orion/continuity-checklist.tsx` | 44px rows. |
| `src/components/orion/dashboard-header.tsx` | Notification bell now opens the risk list; false breadcrumb landmark removed. |
| `src/components/orion/command-palette.tsx` | Added the drill action and internal team members; "Partners" group → "People". |
| `src/components/orion/readiness-score.tsx` | Added `columns` for a two-column factor list. |
| `src/components/orion/settings-tabs.tsx` | Form width capped; fields grouped; revenue field explained; dead disabled button replaced; team table gained an operator-track column. |
| `src/components/orion/value-slider.tsx` | Added a "How this is calculated" disclosure showing the actual arithmetic and thresholds; 44px slider row. |
| `src/components/orion/risk-alert.tsx` | 44px disclosure target. |
| `src/components/ui/sidebar.tsx` | `min-w-0` on `SidebarInset`. |
| `src/components/ui/checkbox.tsx`, `src/components/ui/switch.tsx` | 44×44 invisible hit area around the control. |
| `src/components/landing/product-preview.tsx` | Uses the shared `initials`. |
| `src/lib/fuzzy.check.ts`, `src/lib/value-model.check.ts` | Import paths fixed so they actually run. |
| `package.json`, `tsconfig.json` | `check:unit` script; `allowImportingTsExtensions`. |

---

## Components redesigned

**`BusinessStatus` (new, Operations).** Replaces a lone readiness card that left
~500px of empty column. Leads with *"Northstar Coffee can operate for about one
day without you"*, shows the score as supporting evidence, and puts today's three
shifts beside it with the uncovered one marked *Falls to you*. Consequence before
score (§68), continuity-first (§60), recognition over recall (§22).

**`AbsenceDrill` (new, Continuity).** The plan is now executable. Five stages in
the order a real absence takes, a progress indicator, an explicit *"Rehearsal
only — no access is granted"* badge on every step, and an ending stated as
achieved value with the specific blockers found — not "step 5 complete"
(Peak–End, §10; §67; §48).

**`BenchRow` (new, Partners).** Internal employees and external partners in one
comparable shape, ranked by ladder position. Each row shows evidence
(*"11 shifts run with you off-site, 96 supervised"*), named gaps
(*"Cannot yet: payroll run, vendor contract negotiation"*), and one specific next
action (*"Run one payroll cycle with Dana observing"*) (§66, §61, §63).

**`PermissionMatrix` (rewritten).** Was: click a radio, authority changes, toast.
Now: click stages a pending change, a live region announces *"1 change not
applied yet"*, and applying requires a dialog that names each widening
(*"Manage payroll · No access → Full. Can act without a ceiling."*), followed by
a toast with undo. A scope header states operator, expiry, and spend ceiling
(§47, §49, §50, B1, B2).

**`PartnerCard` (rewritten).** One primary action plus an overflow menu instead
of four wrapped buttons. The trust ladder is on the card. The fit score carries
its basis *and* what Orion cannot see (§28, §64).

**`ContinuityScenarioCard` (rewritten).** One structure for every state, a
five-state lifecycle badge, spend ceiling, blocker list, last-tested and
next-review dates (§32, §48, §62, §67).

---

## Usability problems fixed

- **Readiness shown five times → once, plus one explanation.** Continuity now
  leads with plan *state* and links to the breakdown rather than copying it.
- **Operations answered "how are we doing" but not "what if I vanish today".**
  Coverage today is now on the page, with the exposed shift called out by name.
- **Continuity could not be tested.** Now it can, and the result is recorded and
  displayed.
- **Authority could be granted by one mis-click.** Now staged, reviewed, and
  undoable.
- **Partners rendered two cards and ~900px of nothing.** The default tab is now
  the five-person bench; the browse tab shows all five operators in a denser grid.
- **Employees were invisible as operators.** The GM and shift lead are on the
  bench, in Settings › Team, and in the command palette.
- **"Verified" claims without evidence.** No UI surface uses the word; the ladder
  rung "Verified partner" is now "References checked", and skill lists are headed
  "Demonstrated across N recorded assignments".
- **Bare scores.** Reputation and fit both state what they are computed from; fit
  also states what Orion does not know.
- **Four boxed groups of one item.** One date-ordered list, soonest first, with
  relative urgency ("in 5d").
- **Six ragged contact cards.** A table with the two incomplete records first and
  a specific action naming what is missing ("Add name and phone number").
- **Deleting a trigger was instant and silent.** Now states the consequence
  ("Nothing will happen automatically when check-ins are missed…") with undo.
- **Dead affordances.** The notification bell opens the risk list; "Invite
  member" explains why it is not connected yet instead of sitting disabled.
- **Unexplained billing math.** A disclosure shows the multiplication and the
  three recommendation thresholds, and states the numbers are the user's own.
- **Settings form spanned 1150px.** Capped at ~830px, grouped into *Identity* and
  *How the business runs*, with the revenue field explaining why it is collected.
- **Copy bug found during review.** `String.toLowerCase()` was splicing
  sentence-cased facts mid-sentence and rendering "Northstar" as "northstar";
  replaced with `lowerFirst`, with a regression check.
- **Data inconsistency found during review.** The plan claimed "3 rules active"
  while the rule list showed 2 active and 1 paused.

## Accessibility improvements

- **Skip link added** and verified as the first tab stop; focus lands on `#main`.
- **Two nested `<main>` landmarks → one.** `SidebarInset` already renders the
  page's `main`; the inner element is now a `div` skip target.
- **False `<nav aria-label="Breadcrumb">`** around a one-item label removed.
- **Touch targets.** Permission-matrix cells are now full-cell 44px labels rather
  than bare 16px radios; checkbox and switch primitives carry a 44×44 invisible
  hit area (verified by clicking 14px outside the visible box); checklist, rule
  action, notification, and 2FA rows are 44px; disclosure summaries and the value
  slider row are 44px.
- **Live regions** on the pending-permissions bar and the partner result count.
- **Radio labels** now include the level's meaning, not just its name.
- **Colour independence.** The exposed coverage row carries an icon and the text
  "Falls to you", not just a tint; plan states carry text labels.
- **Keyboard.** Skip link → main → command palette (⌘K, arrow traversal, Enter)
  verified; the drill and both confirmation dialogs are Radix dialogs with focus
  trapping and Escape.

## Responsive improvements

- **Horizontal page scroll eliminated.** `SidebarInset` was `flex-1` without
  `min-w-0`, so a wide table pushed the entire page sideways — Continuity
  overflowed by 152–160px at 768 and 1024. Wide tables now scroll inside their own
  container; the body never does.
- **Bench rows** keep the avatar beside the content at every width; only the
  action column drops below on small screens.
- **Emergency contacts table** progressively drops the phone column below `sm`
  (folded into the name cell) and email below `lg`.
- **Partner grid** gains a fourth column at `2xl`.
- **Risk queue and readiness breakdown** use two columns from `xl` / `md`.
- **Settings** panels are width-capped so nothing stretches across a wide screen.

---

## Validation

Run from the repository root. All commands were run after the final edit.

| Command | Outcome |
| --- | --- |
| `pnpm format:write` then `pnpm format:check` | `All matched files use Prettier code style!` |
| `pnpm lint` | `✔ No ESLint warnings or errors` |
| `pnpm typecheck` | Exit 0, no diagnostics |
| `pnpm check:unit` | `fuzzy ok` / `value-model ok` / `text ok` |
| `pnpm build` | `✓ Compiled successfully`, `✓ Generating static pages (10/10)`, all 9 routes emitted |

`pnpm check` runs lint + typecheck + unit checks together.

### Browser verification

Driven with Playwright against `pnpm dev`:

- **30/30 route × width combinations** (`/`, operations, partners, continuity,
  settings × 1440, 1280, 1024, 768, 390, 360) returned HTTP 200 with **zero
  horizontal overflow**, exactly one `<main>`, exactly one `<h1>`, and no runtime
  error.
- **Absence drill** walked Trigger → Confirmation → Activation → Access → Review
  and ended on *"Northstar covered a full day without you … Orion found 2 things
  that would still have needed you."*
- **Permission staging**: widening Manage payroll produced *"1 change not applied
  yet"*, a dialog reading *"No access → Full. Can act without a ceiling."*, then
  *"1 permission updated for Marcus Okafor … Undo"*.
- **Expanded hit areas**: a click 14px outside a checkbox's visible box toggles
  it.
- **Keyboard**: first Tab focuses "Skip to main content"; Enter moves focus to
  `#main`; ⌘K opens the palette and typing filters it.

### Note on running both at once

`pnpm build` overwrites `.next` and will break a `pnpm dev` server running in
parallel (`ENOENT … app-build-manifest.json`). Stop the dev server before
building. This is a Next.js behaviour, not a defect introduced here.

---

## Remaining risks

1. **Everything is mock data and local state.** The drill, permission changes,
   rule edits, and connections persist to component state or `localStorage`, not
   a backend. `PermissionMatrix`'s `onChange` is the intended seam; §47 requires
   the real implementation to await a confirmed server response before showing
   the change as applied.
2. **The drill does not exercise anything.** It replays blockers already recorded
   against the scenario. A real drill must actually send the notifications and
   attempt the permission grants, or it will keep reporting a plan healthier than
   it is — the exact failure §67 exists to prevent.
3. **Recorded drill results are not persisted.** Reloading Continuity restores
   the seeded `drillHistory`, so a fresh drill's outcome is lost.
4. **`verifiedSkills` still carries that name** in `types.ts` and
   `server/db/schema.ts`. No UI uses the word, but the column name will mislead
   the next reader; rename it with the first real migration.
5. **Reputation and fit scores have no published formula.** Each now states its
   inputs, which satisfies §59, but a user cannot reproduce the number. If these
   ever drive ranking in production they need a documented method and a stated
   confidence interval.
6. **`autonomyDays` is a seeded constant,** not derived from the readiness model.
   The Operations headline sentence is therefore asserted, not computed. Deriving
   it is a modelling task, and stating a coverage duration the system cannot
   justify would violate §61.
7. **No automated accessibility or visual-regression suite.** The checks above
   were run once by hand through Playwright; nothing prevents regression. An
   `axe-core` pass in CI is the obvious next step.
8. **Notifications, business switching, and team invites remain unimplemented.**
   They now say so rather than silently doing nothing, but they are not features.
9. **Emergency-contact "Add …" buttons are not wired.** They are correctly
   labelled with what is missing but do not open an editor yet.
10. **Dark mode is defined in tokens but was not visually reviewed** in this pass.

---

# Pass 2 — Orion minimal rounded design system

Pass date: 2026-08-03. Implements the Orion rounded-design runbook against
[`docs/visual-reference-study.md`](./visual-reference-study.md) and
[`docs/orion-design-system.md`](./orion-design-system.md).

This pass is **visual only**. The domain model, tRPC layer, Drizzle schema, WorkOS auth, mock-data
boundary, absence drill, evidence model, permission staging and legal-authority distinctions are all
unchanged. No runtime dependencies were added or removed. Strict TypeScript; no `any`.

## Research

Seven reference sites were inspected **live in a real browser** (Playwright/Chrome, 1440×900), with
computed styles sampled from the DOM rather than estimated. An initial text-only fetch pass was
discarded as unreliable — it described blacksmith.sh as "a light theme with dark text on white"
when the live hero is full-bleed acid yellow, and returned nothing for ramp.com.

`atlaslabs.co` **is a parked GoDaddy domain** and yielded no design observations. No substitute
company was studied; the gap is documented and its intended lessons were sourced from Ramp and
Blacksmith instead.

## Files changed

### New

| File | Purpose |
| --- | --- |
| `src/components/orion/surface.tsx` | The three-layer surface model (canvas → surface → inset) as one primitive. |
| `src/components/orion/action-queue.tsx` | Ranked ordered action list, replacing the equal-weight risk-card grid. |
| `docs/visual-reference-study.md` | Live-site research, per-reference observations, and synthesis. |
| `docs/orion-design-system.md` | Tokens, principles, component patterns, correct/incorrect usage. |

### Removed

| File | Reason |
| --- | --- |
| `src/components/orion/risk-alert.tsx` | Superseded by `ActionQueue`; verified unreferenced before deletion. |

### Modified — foundation

| File | Change |
| --- | --- |
| `src/styles/globals.css` | Rewritten as a centralized token system: radius, surface, text, accent, spacing, control-size, type, shadow, motion and layout-width scales, plus the `.text-display/-title*` editorial classes. Scales are declared once in `@theme` so utilities and `var()` resolve to one source. |
| `src/components/ui/button.tsx` | 44px default (was 36px), 52px `lg`, Orion radii, `secondary` reworked as the muted-surface variant. |
| `src/components/ui/card.tsx` | **Border removed by default** — a card is now separated from the canvas by contrast and radius, not an outline. |
| `src/components/ui/tabs.tsx` | Restyled into the Orion segmented control (pill track, white thumb, 44px triggers). Restyled rather than replaced so Radix's roving-tabindex keyboard behaviour is preserved. |
| `src/components/ui/input.tsx`, `select.tsx`, `textarea.tsx` | Raised to the 44px control floor with `rounded-control`. |
| `src/components/ui/sidebar.tsx` | 44px nav targets, control radius, soft-teal active pill with dark text. |

### Modified — surfaces

| File | Change |
| --- | --- |
| `(dashboard)/layout.tsx` | Content capped at `max-w-app` (1320px). |
| `orion/app-sidebar.tsx` | Sidebar sits on the canvas with no divider; the business switcher is a compact identity object on its own inset. |
| `orion/dashboard-header.tsx` | Canvas-coloured and borderless; redundant page title removed (it is already the `h1` below) and kept for screen readers only; search presents as a rounded command surface. |
| `orion/business-status.tsx` | One `workspace` surface; coverage list is an inset, not a bordered card; 52px primary action. |
| `operations/page.tsx` | `ActionQueue` replaces the 2-column risk grid; remaining `Card`s → `Surface`. |
| `orion/partners-browser.tsx`, `bench-row.tsx` | Bench is one rounded roster surface; dividerless rows with hover; row action promoted to 44px. |
| `orion/trust-progress.tsx` | Stage is **named first**; the path became supporting evidence instead of unexplained teal bars. |
| `continuity/page.tsx` | Top region is one rounded continuity workspace; operator facts are an inset. |
| `orion/absence-drill.tsx` | Drill findings render as a muted inset. |
| `orion/settings-tabs.tsx` | Segmented tabs; form capped at `max-w-form` (860px). |
| `landing/hero.tsx`, `site-header.tsx`, `product-preview.tsx` | Editorial display headline at weight 420; minimal borderless nav; de-bordered product preview. |
| `orion/status-badge.tsx` | Borderless soft-fill chips with AA-matched foregrounds and an `info` tone. |
| `orion/section-header.tsx` | Page titles moved to the editorial scale. |

## Visual problems fixed

- Canvas and working surfaces were both near-white and separated only by a 1px border → genuine
  three-layer contrast model.
- Grids of equal-weight bordered cards → one dominant surface plus a ranked list.
- Heavy `font-semibold`/`font-bold` headings → editorial weight 400–460 with negative tracking.
- Cards nested inside cards → insets that step down in contrast.
- Unexplained teal progress bars → named relationship stages.
- Generic 36px shadcn controls → 44px Orion control scale.

## Accessibility changes

- **`--primary` darkened `#078f80` → `#078577`.** The value suggested in the spec measured 4.00:1
  against white and failed AA for white button labels.
- **`--foreground-muted` darkened to `#646a65`** so it clears 4.5:1 on *every* surface it can sit
  on, including `surface-strong` (the neutral chip, previously 4.40:1).
- **All `text-primary` → `text-primary-strong`** (19 sites): teal as *text* was failing AA.
- Touch targets raised to 44px: buttons, inputs, selects, tabs, nav items, the disclosure summary in
  the action queue, the bench-row name button, and the landing logo link.
- Fixed a 360px horizontal overflow caused by the partners segmented control.
- Non-colour status redundancy retained; focus indicators verified on all 72 tabbables of the
  continuity route; one `h1` and one `main` per page.

### Deliberate removal: dark mode

The previous `.dark` token block was **removed**. It was unreachable — no `ThemeProvider` is
mounted, nothing ever sets the `.dark` class, and the pass-1 changelog recorded it as never visually
reviewed. The runbook also excludes introducing a dark dashboard theme. Seventeen `dark:` variants
remain inside vendored `components/ui/*`; they are inert. **Re-introducing dark mode requires a
fresh contrast solve — do not simply restore the old block.**

## Responsive changes

Verified at 1440 / 1280 / 1024 / 768 / 390 / 360 across all five routes (30 combinations):
zero horizontal overflow, no clipped actions, no off-screen dialogs. Wide content scrolls inside its
own track. Mobile leads with status → action → coverage.

## Validation

| Command | Result |
| --- | --- |
| `pnpm format:check` | pass (after `format:write`) |
| `pnpm lint` | pass — no ESLint warnings or errors |
| `pnpm typecheck` | pass |
| `pnpm check:unit` | pass — `fuzzy ok`, `value-model ok`, `text ok` |
| `pnpm build` | pass — 10/10 static pages generated |

There is no `pnpm test` script in this repository; `check:unit` is its equivalent and was run.

Automated audit (all routes × all breakpoints), run in-browser:

- Contrast: **clean** — every text node meets WCAG 2.2 AA. Colours were resolved through a canvas
  rather than string-parsed, because computed backgrounds serialize as `oklab()`/`oklch()` and a
  regex parser silently misreads them (this produced false failures mid-pass).
- Touch targets: clean, with documented exemptions for controls whose target is extended by a
  `before:size-11` pseudo-element or an associated 44px `<label>`.
- Overflow / landmark / heading structure: clean.

Workflows exercised manually in the running app: navigation, ⌘K command palette, absence drill
(all five stages), continuity scenario selection, permission matrix, partner roster actions,
settings tabs, mobile navigation, focus order, and Escape-to-dismiss.

## Code review findings fixed

1. **Selected subscription plan lost its outline.** `border-primary` set a colour on a 0-width
   border once `Card` became borderless; added an explicit `border-2`. Audited the other three
   `border-<colour>` usages — all already carry a width.
2. **`max-w-container-form` / `max-w-container-max` never applied.** Tailwind strips the namespace,
   so `--container-form` generates `max-w-form`. `--container-max` was additionally renamed to
   `--container-app` because it would have shadowed Tailwind's built-in `max-w-max`.
3. **Circular token aliases.** Scales were defined in both `:root` and `@theme inline`, producing
   `--x: var(--x)`; each scale is now declared exactly once.
4. **Segmented control stretched full width** and pushed the Security tab off-screen.
5. **Token vocabulary split.** Orion-authored files normalized to Orion names
   (`text-foreground-muted`, `bg-primary-soft`); vendored `components/ui/*` keeps shadcn names, which
   now resolve to Orion values, so upstream diffs stay readable.

## Remaining risks

1. **`atlaslabs.co` was never reviewed** — it is a parked domain. If the product owner meant a
   different URL, the landing page and empty states should be revisited against it.
2. **Dark mode is gone**, as described above.
3. **No visual-regression or `axe-core` suite.** This pass's checks were scripted ad hoc against the
   running app; nothing prevents regression. Carrying the in-browser audit into CI is the obvious
   next step, and it would also cover the pass-1 risk of the same name.
4. **`Card` and `Surface` coexist.** They share the same surface treatment today, but two ways to
   make a surface can drift. New Orion code should prefer `Surface`.
5. **The `info` status tone is defined but currently unused** in product code.
6. **Empty, loading and error states were not individually redesigned** beyond inheriting the new
   tokens; `loading.tsx` skeletons still use `Card`.
7. All pass-1 risks that are not visual (unwired notifications, `verifiedSkills` column name,
   unpublished score formulas, seeded `autonomyDays`, unwired emergency-contact buttons) remain open
   and were deliberately untouched.

---

# Pass 3 — Atlas Labs correction and dark mode

Pass date: 2026-08-03. Two owner-directed follow-ups to pass 2.

> **Concurrent work note.** During this pass another agent was building a "bypass" (death/incapacity)
> feature in the same working tree: `dashboard/continuity/bypass/`, `lib/bypass.check.ts`, a new
> `check:unit` entry, and an action link on the continuity page. **None of that is this pass's work
> and none of it was modified here.** It is mentioned because (a) it briefly broke `typecheck` while
> being written, (b) concurrent `next build` runs clobbered `.next` out from under the dev server
> twice, and (c) it surfaced a real defect in the design system, below.

## 1. Atlas Labs — reference corrected

Pass 2 recorded Atlas Labs as unavailable because `atlaslabs.co` is a parked GoDaddy domain. The
correct domain is **`atlaslabs.id`**, supplied by the product owner. It was inspected live and
`docs/visual-reference-study.md` §7 now contains the real study, replacing the "unavailable" entry.

What the real site actually shows, measured:

- Hero headline in **Libre Baskerville, 36px, weight 400, `-0.025em`**, phrased as a question.
- The serif appears on **exactly two elements in the entire page**; everything else is Geist — the
  same UI face Orion already uses.
- Hero section is `h-svh` with content occupying y=176→350: **~80% deliberately empty**.
- Prompt surface: `22px` radius, `512×102px`, hairline border, near-invisible shadow.
- Three-item nav, one filled CTA.
- Lower sections use **gradient bento tiles** — reviewed and **rejected**, since the runbook excludes
  both decorative gradients and bento-grid landing pages.

### Applied to Orion

| Change | File |
| --- | --- |
| `.text-editorial` — Source Serif 4, weight 400, `-0.025em`. Scoped to the landing hero and empty/first-run headlines; explicitly forbidden in operational UI. | `globals.css`, `layout.tsx` |
| Landing hero set in the editorial serif, with more vertical breathing room (`pt-28`→`pt-40` at `sm`). | `landing/hero.tsx` |
| `EmptyState` recomposed as a calm centred column: `py-16`, larger icon, serif headline, one action. | `orion/empty-state.tsx` |

A **different serif** is used deliberately. Libre Baskerville is part of Atlas's identity, and the
runbook forbids copying reference brand typography; Source Serif 4 reads institutional rather than
fashionable, which suits a product an attorney or insurer may evaluate. To remove the serif entirely,
drop `.text-editorial` from those two files — nothing else depends on it.

## 2. Dark mode

Pass 2 removed a `.dark` block that was unreachable and never reviewed, and warned that restoring it
would require a fresh contrast solve. That solve was done; **the old block was not restored.**

| Change | File |
| --- | --- |
| `.dark` token block — surfaces, text, accents, status tones, shadows, shadcn remaps. | `globals.css` |
| `ThemeProvider` client boundary (`next-themes`, `class` strategy, `defaultTheme="system"`). | `components/theme-provider.tsx`, `app/layout.tsx` |
| Three-way Light / Dark / Match-system control in the dashboard header. A two-state flip cannot express "system", and the current mode is named in text, not carried by icon alone. | `orion/theme-toggle.tsx`, `orion/dashboard-header.tsx` |

Two results that are easy to get wrong and are documented in the CSS itself:

1. **The dark accent takes a near-black label.** White on `#54aba1` measures **4.02:1** and fails;
   `--primary-foreground` is ink (`#0b0f0b`, 7.1:1) in dark.
2. **Teal as text needs its own value.** `--primary-strong` exists because the fill colour alone does
   not clear 4.5:1 against the darkest surfaces.

Dark surfaces get *lighter* as they come forward (inverting the light ramp's direction, keeping its
meaning), and shadows only deepen edges because elevation cannot read against a dark canvas.

`suppressHydrationWarning` is set on `<html>` only — next-themes writes the resolved theme before
paint, so server and client class lists differ by design.

## 3. Design-system defect found and fixed

`--foreground-faint` shipped in pass 2 as a genuinely lighter tone "for decorative glyphs and rules
only — never text". **Within minutes of existing it was used for real text** on the concurrently
built bypass page (three usages), measuring **3.43:1 in dark mode**.

Any value light enough to read as "faint" cannot clear 4.5:1, so the distinction was **removed rather
than policed**: `--foreground-faint` now resolves to `--foreground-muted` in both themes. The name is
kept to express intent. This fixed the violation to **6.12:1** without editing another agent's
in-flight file, and removes the trap for everyone.

## Validation

| Command | Result |
| --- | --- |
| `pnpm format:check` | pass |
| `pnpm lint` | pass |
| `pnpm typecheck` | pass |
| `pnpm check:unit` | pass (now includes the concurrently added `bypass ok`) |
| `pnpm build` | pass |

Automated in-browser audit, **both themes**, 6 routes (including the new `/dashboard/continuity/bypass`)
× 4 breakpoints:

- **Light: clean** — contrast, touch targets, overflow, landmarks.
- **Dark: clean** after the `--foreground-faint` fix.

Colours are resolved through a canvas rather than string-parsed; computed backgrounds serialize as
`oklab()`/`oklch()` and a regex parser silently misreads them.

## Remaining risks

1. **Atlas Labs' gradient bento tiles were rejected, not adopted.** If the owner wanted that treatment
   too, the lower landing sections should be revisited — it conflicts with the runbook as written.
2. **The serif is a taste call.** It is confined to two files and trivially removable, but it is the
   most opinionated change in this pass.
3. **Concurrent work in the same tree.** The bypass feature and this design pass touched
   `continuity/page.tsx` and `package.json` independently. Both survived, but a `git diff` review
   before commit is advisable, and shared `.next` collisions will recur while both run.
4. **Dark mode has no visual-regression coverage**, same as light — the audit is scripted ad hoc.
5. Dark mode was verified programmatically on every route and visually screenshotted on all six
   (landing, operations, partners, continuity, settings, bypass) at desktop width. Dark was not
   screenshotted at every mobile breakpoint — the programmatic audit covers those.
6. All pass-1 and pass-2 risks that were not addressed here remain open.
