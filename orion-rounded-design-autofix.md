# Orion Minimal Rounded Design System — Autonomous Claude Code Runbook

## Run

Save this file as:

```text
orion-rounded-design-autofix.md
```

Place it in the root of `withorion_webapp`, then run:

```bash
cd ~/projects/withorion/withorion_webapp && \
claude --dangerously-skip-permissions \
  --append-system-prompt-file ./ruleset.md \
  --effort high \
  "$(cat ./orion-rounded-design-autofix.md)"
```

Claude Code should run this task autonomously. Do not paste only selected sections; provide the entire file.

---

# Autonomous task

You are the principal product designer and frontend engineer responsible for transforming the existing Orion application into a distinctive, minimalist, rounded product experience.

Work only inside the current `withorion_webapp` repository.

Do **not** rebuild the application from scratch. Preserve the current:

- T3 architecture
- routes and domain model
- partner system
- continuity workflows
- absence drill
- evidence-backed trust model
- permission staging
- accessibility fixes
- responsive fixes
- working tests and validation scripts

The current product logic is substantially stronger than its visual identity. Your task is to build and apply a coherent Orion design system based on simplicity, rounded geometry, strong hierarchy, and calm operational confidence.

Treat `ruleset.md` as binding.

## Completion condition

Continue working until all of the following are true:

1. The visual-reference study is complete.
2. A centralized Orion design-token system exists.
3. The global application shell uses the new system.
4. Operations, Partners, Continuity, Settings, and the landing page use the new system consistently.
5. The interface no longer resembles a generic shadcn admin dashboard.
6. All major workflows remain functional.
7. Desktop, tablet, and mobile layouts are visually verified.
8. Accessibility requirements remain satisfied.
9. Formatting, lint, type checks, tests, and the production build pass.
10. A final code review finds no unresolved high-severity issues introduced by this work.

Do not stop after writing an audit or plan. Implement, test, visually inspect, review, and fix.

---

# Claude Code workflow and skills

Use the strongest available Claude Code capabilities deliberately.

## Required capability use

### `/run-skill-generator`

If the repository does not already contain a reliable project-specific run skill, invoke `/run-skill-generator` first so later visual verification uses a repeatable launch process.

If an equivalent project run skill already exists and is current, inspect and reuse it instead of regenerating it unnecessarily.

### `/batch`

Use `/batch` or parallel subagents for independent research and audit work where it reduces wall-clock time without creating file collisions.

Good parallel tasks:

- visual-reference research
- token and component audit
- landing-page audit
- dashboard-route audit
- accessibility review
- responsive-layout review

Do not dispatch multiple agents to edit the same shared token or shell files concurrently.

### `/run`

Use `/run` to launch and inspect the actual application after major implementation stages.

Do not rely only on static source inspection.

### `/debug`

Invoke `/debug` when:

- runtime rendering fails
- hydration errors appear
- styles conflict
- responsive overflow appears
- tests fail for unclear reasons
- unexpected component behavior remains after one direct fix attempt

Debug systematically rather than applying random CSS patches.

### `/verify`

After implementation, invoke `/verify` to validate the product by running it and exercising affected routes and interactions.

Verification must include visual and behavioral inspection, not only compilation.

### `/code-review`

After verification, invoke `/code-review` against the final diff.

Fix every high-severity issue and all reasonable medium-severity issues caused by this work. Re-run validation after fixes.

## Subagents

Use specialized subagents when useful:

- `visual-researcher`
- `design-system-architect`
- `dashboard-reviewer`
- `landing-page-reviewer`
- `accessibility-reviewer`
- `responsive-reviewer`

Subagents should return concise findings with file paths and prioritized recommendations. The main session owns final architectural decisions and shared files.

Use project-scoped memory for reusable design-system and architecture discoveries if project agent memory is already enabled.

---

# Required reference research

Before changing the UI, inspect the current official public websites below.

Do not rely only on supplied screenshots, memory, third-party galleries, or generic design summaries.

The supplied screenshots are starting references only. Current live official sites are the source of truth for the research phase.

## Ramp

```text
https://ramp.com
```

Study:

- operational clarity
- bold but restrained typography
- strong action hierarchy
- reduction of complex business concepts
- controlled accent-color use
- major surface composition
- business credibility
- consequence-oriented product language

Use Ramp for:

- hierarchy
- operational directness
- calls to action
- confidence
- simplifying business complexity

Do not copy:

- neon yellow
- business-card imagery
- brand-specific typography
- exact layout or copy

## Uber

```text
https://www.uber.com
```

Study:

- task-first composition
- obvious primary actions
- large accessible controls
- plain-language labels
- high-contrast hierarchy
- immediate comprehension
- consumer-grade usability

Use Uber for:

- Fitts’s Law
- Hick’s Law
- direct task framing
- simplicity for nontechnical users

Do not copy Uber’s black-and-white identity wholesale.

## Blacksmith

```text
https://www.blacksmith.sh
```

Study:

- severe reduction
- confident whitespace
- simple geometry
- limited choices
- strong central focus
- low visual noise
- editorial scale

Use Blacksmith for:

- restraint
- spatial confidence
- avoiding generic SaaS clutter
- focus through composition

Do not copy:

- its triangle
- monochrome branding
- exact hero composition

## PostHog

```text
https://posthog.com
```

Study:

- memorable product identity
- recognizability
- willingness to reject generic SaaS conventions
- cohesive visual world
- distinctive interaction patterns

Use only the lesson that a technical product should be visually recognizable.

Do not copy:

- retro-computer styling
- visual chaos
- novelty windows
- ironic urgency
- dense decoration
- game-like chrome

Orion must remain calm, serious, and trustworthy.

## Spotify

```text
https://open.spotify.com
```

Also inspect:

```text
https://www.spotify.com
```

Study:

- rounded surface hierarchy
- stable application shell
- compact roster and content rows
- strong grouping
- clear persistent navigation
- scannable repeated items
- restrained container nesting

Use Spotify for:

- partner roster presentation
- rounded surfaces
- list hierarchy
- stable navigation
- compact repeated records

Do not copy:

- its dark theme
- entertainment styling
- album-grid visual language
- brand-specific controls

## Atlas Labs

```text
https://atlaslabs.co
```

Atlas Labs is a direct visual reference supplied by the product owner, not an assumption that it is a widely established design leader.

Study the actual site for:

- generous whitespace
- quiet central composition
- minimal navigation
- editorial typography
- soft rounded prompt surfaces
- one dominant interaction
- confidence through reduction
- restrained page framing

Use Atlas Labs for:

- landing-page calmness
- first-run states
- empty states
- central focus
- whitespace

Do not copy:

- its brand mark
- its name
- exact copy
- exact prompt-box composition

Do not accidentally inspect or imitate a different company named Atlas.

## Scale AI

```text
https://scale.com
```

Study:

- institutional credibility
- presentation of complex systems
- serious enterprise positioning
- large, structured typography
- evidence-led communication
- section transitions
- technical depth made executive-readable

Use Scale AI for:

- infrastructure credibility
- high-stakes product communication
- enterprise trust
- balancing simplicity with seriousness

Do not copy:

- defense imagery
- customer logos
- brand identity
- exact navigation
- dark institutional motifs

## Synthesis target

Do not average these references into generic SaaS styling.

Synthesize distinct lessons:

| Reference | Orion lesson |
|---|---|
| Ramp | Operational clarity and action hierarchy |
| Uber | Immediate comprehension and task-first controls |
| Blacksmith | Reduction, whitespace, and visual confidence |
| PostHog | Recognizable product identity |
| Spotify | Rounded application surfaces and scannable rosters |
| Atlas Labs | Calm central composition |
| Scale AI | Institutional trust and infrastructure credibility |

The intended synthesis is:

> Uber’s simplicity, Blacksmith’s spatial confidence, Ramp’s operational clarity, Spotify’s rounded hierarchy, Atlas Labs’ calmness, PostHog’s recognizability, and Scale AI’s institutional credibility.

Orion must still look like Orion.

---

# Research artifact

Before visual implementation, create:

```text
docs/visual-reference-study.md
```

For every reference, document:

- official URL inspected
- date inspected
- pages or sections reviewed
- observed visual patterns
- observed interaction patterns
- patterns appropriate for Orion
- patterns inappropriate for Orion
- concrete implementation implications

Add a synthesis section covering:

- shared patterns
- conflicts among the references
- principles selected for Orion
- principles rejected
- how the final visual system supports Orion’s category

Do not begin broad visual implementation until this document exists.

---

# Current-state diagnosis

The current interface is functionally credible but visually too close to a conventional enterprise dashboard.

Common problems to assess and fix:

- excessive outlined rectangles
- too many card-shaped containers
- insufficient distinction between page canvas and working surfaces
- inconsistent rounding
- large amounts of low-contrast gray
- administrative form styling
- weak product personality
- repeated elements with equal visual weight
- long buttons containing sentence-like labels
- metadata that competes with primary information
- excessive use of visible boundaries
- insufficient contrast between primary action and secondary detail

Preserve valuable information. Reduce visible structure.

---

# Orion visual direction

## Core concept

Orion is a **soft operational workspace**.

The interface should feel like carefully placed working surfaces on a calm canvas, not a dashboard assembled from dozens of bordered cards.

It must be:

- minimalist
- rounded
- calm
- direct
- approachable
- credible
- operational
- trustworthy
- usable under pressure

The product must be simple enough for a coffee-shop owner and credible enough for an experienced operator, attorney, accountant, or insurer evaluating continuity controls.

## Simplicity before decoration

Use:

- stronger grouping
- fewer containers
- fewer labels
- plain language
- larger meaningful type
- obvious actions
- progressive disclosure
- restrained detail
- calm whitespace

Do not remove evidence, authority distinctions, warnings, or operational consequences merely to make screens sparse.

Apply:

- Fitts’s Law
- Hick’s Law
- Miller’s Law
- Jakob’s Law
- Tesler’s Law
- Gestalt proximity
- Gestalt common region
- Von Restorff effect
- progressive disclosure
- recognition over recall
- Nielsen heuristics
- WCAG 2.2 AA

---

# Design tokens

Create one centralized token system.

Do not scatter arbitrary values across components.

## Radius scale

Use rounded geometry consistently without making Orion childish or bubbly.

```css
--radius-xs: 6px;
--radius-sm: 10px;
--radius-md: 14px;
--radius-lg: 20px;
--radius-xl: 28px;
--radius-pill: 999px;
```

Suggested use:

- compact controls: `10px`
- buttons and inputs: `12px–14px`
- standard surfaces: `16px–20px`
- major workspace surfaces: `24px–28px`
- status chips: pill
- active navigation: `12px–14px`

Do not place every text block inside a rounded container.

## Color system

Use a warm, near-white foundation.

Suggested starting values:

```css
--background: #f7f7f4;
--surface: #ffffff;
--surface-muted: #f0f1ee;
--surface-strong: #e7e9e5;

--foreground: #111311;
--foreground-muted: #666c67;
--foreground-subtle: #858b86;

--border: rgba(17, 19, 17, 0.08);
--border-strong: rgba(17, 19, 17, 0.14);

--primary: #078f80;
--primary-hover: #08766d;
--primary-soft: #dff4ef;
--primary-foreground: #ffffff;

--success: #187c58;
--success-soft: #e2f3ea;

--warning: #a85f13;
--warning-soft: #fff0dd;

--danger: #bd3944;
--danger-soft: #fde8ea;

--info: #456f9d;
--info-soft: #e8f0f8;
```

These are starting values, not an excuse to skip contrast validation.

Teal represents:

- primary action
- selected state
- active continuity
- meaningful progress
- confirmed relationship
- protected state

Do not use teal decoratively across every surface.

## Typography

Prefer:

- Geist Sans
- Inter
- another highly legible modern sans-serif already compatible with the project

A restrained editorial serif may be used only for selective landing-page moments if it improves the composition. Do not use serif for operational interfaces, forms, tables, or dense workflows.

Suggested scale:

```css
--text-xs: 12px;
--text-sm: 14px;
--text-base: 16px;
--text-lg: 18px;
--text-xl: 22px;
--text-2xl: 28px;
--text-3xl: 36px;
--text-display: clamp(42px, 5vw, 72px);
```

Use:

- near-black primary text
- fewer uppercase labels
- sentence case
- strong page headlines
- moderate font weights
- generous line height
- limited muted text

Typography should establish hierarchy before boxes and borders do.

## Spacing scale

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
```

## Control sizes

```css
--control-sm: 36px;
--control-md: 44px;
--control-lg: 52px;
```

Minimum interactive target:

```text
44 × 44px
```

## Shadows

Use shadows sparingly.

```css
--shadow-xs:
  0 1px 2px rgba(17, 19, 17, 0.04);

--shadow-sm:
  0 1px 2px rgba(17, 19, 17, 0.04),
  0 4px 12px rgba(17, 19, 17, 0.04);

--shadow-md:
  0 2px 4px rgba(17, 19, 17, 0.04),
  0 12px 32px rgba(17, 19, 17, 0.06);
```

Do not create floating-card soup.

## Motion

Use motion only to explain state.

Suggested durations:

- hover and press: `120–180ms`
- drawers and panels: `180–240ms`
- no bouncing
- no decorative page-entry sequences
- no excessive fade-ins

Respect `prefers-reduced-motion`.

---

# Surface hierarchy

Create a clear three-layer system.

## Canvas

Warm near-white page background.

## Primary surface

White or near-white working areas containing the page’s dominant task or status.

## Secondary surface

Muted grouping areas, compact lists, filters, insets, and inactive controls.

Prefer:

- background contrast
- spacing
- typography
- dividers

over constant `1px` outlines.

Use borders when they clarify:

- inputs
- selected states
- permission boundaries
- tables
- warnings
- destructive actions

Avoid nested visible containers.

---

# Global shell

## Sidebar

Make the sidebar feel like a calm product navigation rail rather than an admin template.

Requirements:

- warm off-white or muted surface
- integrated appearance
- minimal hard divider
- compact but generous business switcher
- rounded active state
- subtle teal tint for active navigation
- dark readable active text
- stable iconography
- functional collapsed state
- approximately `44px` navigation targets
- `12px–14px` navigation radius

The current business should feel like a compact identity object, not a generic select input.

## Top bar

Use the top bar for:

- sidebar toggle
- search or command interface
- notifications
- profile

Do not repeat the page title unnecessarily if it is already clear in page content.

Search should look like a rounded command surface.

## Main content

Use a deliberate maximum width, approximately:

```css
max-width: 1320px;
```

Allow wider content only for tables, timelines, matrices, or comparisons that require it.

---

# Buttons and actions

Every page gets one visually dominant action.

## Primary button

- teal or near-black fill
- white text
- concise label
- `44px–52px` height
- rounded
- optional directional icon
- clear focus state

## Secondary button

- muted surface
- little or no outline
- dark text
- lower visual prominence

## Tertiary action

- text or icon
- no permanent container unless required for target size
- visible hover and focus treatment

Avoid long sentence-sized button labels.

Prefer:

- Confirm availability
- Run payroll together
- Invite for trial shift
- Review gaps
- Assign backup
- Run drill

---

# Operations page

Preserve the current evidence-backed logic.

## Primary status surface

The statement:

> Northstar Coffee can operate for about one day without you.

is the visual center of the page.

Create one large, softly rounded primary surface containing:

- autonomy statement
- concise constraint explanation
- evidence or confidence
- one primary action
- compact coverage view

Do not make it appear as multiple bordered cards joined together.

The surface should feel closer to Ramp’s strong product framing than to an analytics dashboard.

## Coverage today

Render coverage as a rounded timeline or compact stacked schedule.

Show:

- shift
- responsible operator
- backup
- exposed period
- consequence
- direct resolution action

Use minimal separators.

Use a soft warning surface only for exposed periods.

## Action queue

Replace equal-weight risk cards with one ranked action-list surface.

Example:

```text
1  Assign backup closer
   Saturday close cannot run without you.
   Critical                                  Resolve

2  Review vendor contract
   Supply agreement expires in 38 days.
   High                                      Review
```

The ordered list should make priority obvious.

---

# Partners page

Preserve the internal-candidate and evidence model.

Render the bench as one rounded roster surface inspired by Spotify’s scannable list hierarchy, without copying Spotify’s aesthetics.

Each person row should show only:

- avatar
- name
- role
- internal team or partner network
- readiness stage
- strongest evidence
- most important gap
- one next action

Move deeper detail into progressive disclosure:

- complete assignment history
- references
- incident history
- evidence detail
- capability detail
- availability history

## Relationship progression

Do not use unexplained teal bars.

Use a named progression:

```text
Introduced
Trial shift
Worked together
Trusted partner
Backup operator
Successor candidate
```

Every stage should have explicit evidence requirements.

Avoid unsupported language such as “trusted,” “qualified,” or “verified” without supporting evidence.

---

# Continuity page

Make the top region one rounded continuity workspace.

Include:

- plan state
- plain-language confidence statement
- last tested date
- blocker count
- primary drill action
- primary operator
- backup operator
- review date

Example structure:

```text
Tested — Short absence

Your one-day plan was rehearsed end to end.

Two blockers still require attention.

[Run another drill]

Primary operator: Marcus
Backup operator: Lena
Last tested: May 2
```

Render drill findings as a muted inset rather than another major bordered card.

## Scenarios

Use clean selectable rows or tiles.

Each scenario should surface:

- status
- trigger
- duration
- assigned operator
- last test
- next action

Avoid repeating long explanation text on every scenario.

Keep untested and inactive scenarios visually quiet.

---

# Settings page

Make settings feel like a calm consumer product rather than enterprise administration.

Use:

- narrower form width
- rounded segmented tabs
- grouped form sections
- minimal outer borders
- generous separation between groups
- restrained helper text
- obvious save behavior only when changes exist

Prefer:

```text
Business details

Identity
[ fields ]

How the business runs
[ fields ]

Revenue and planning
[ fields ]
```

Use spacing and dividers instead of placing the entire form inside one giant outlined rectangle.

---

# Landing page

The landing page should clearly express Orion’s new category.

Suggested hero:

```text
Orion

Get a partner on demand.

Build trusted operating relationships before illness,
burnout, leave, or succession makes them urgent.

[Set up Orion] [See how it works]
```

Use:

- large editorial headline
- minimal navigation
- substantial intentional whitespace
- one rounded product preview or continuity visual
- strong near-black typography
- restrained teal
- one dominant CTA

Do not build another generic SaaS bento-grid landing page.

Use Atlas Labs for calmness, Blacksmith for whitespace, Uber for directness, Ramp for credibility, and Scale AI for infrastructure seriousness.

---

# Orion product identity

Develop a subtle functional motif based on:

- continuity
- handoff
- orbit
- connection
- backup paths
- staged progress

Possible expressions:

- linked nodes
- segmented handoff paths
- paired operator markers
- soft orbital arcs
- layered continuity tracks
- a simple two-node handoff glyph

The motif must clarify product meaning.

Do not add generic abstract gradients, decorative AI waves, or irrelevant illustrations.

---

# Reusable primitives

Create or refine reusable primitives only where they encode real Orion conventions:

- `OrionSurface`
- `OrionInset`
- `OrionButton`
- `OrionIconButton`
- `OrionSegmentedControl`
- `OrionStatus`
- `OrionActionRow`
- `OrionPersonRow`
- `OrionProgressPath`
- `OrionEmptyState`
- `OrionPageHeader`
- `OrionSection`
- `OrionCommandBar`

Do not wrap shadcn components without adding meaningful design-system behavior.

Every primitive must preserve accessibility.

---

# Accessibility requirements

Maintain or improve:

- WCAG 2.2 AA contrast
- minimum `44px` targets
- keyboard navigation
- visible focus states
- semantic headings
- one valid primary landmark
- skip link
- reduced motion
- non-color status communication
- accessible segmented controls
- accessible dialogs and drawers
- readable muted text
- mobile touch ergonomics

Do not trade accessibility for minimalism.

---

# Responsive verification

Visually inspect all affected routes at approximately:

- `1440px`
- `1280px`
- `1024px`
- `768px`
- `390px`
- `360px`

Mobile must be intentionally composed, not merely stacked.

Mobile priority:

1. current business status
2. urgent action
3. today’s coverage
4. operator contact
5. continuity activation or drill
6. recent changes

Verify:

- zero horizontal overflow
- no clipped actions
- no unreadably compressed roster rows
- no off-screen dialogs
- usable touch targets
- stable navigation
- logical reading order

---

# Explicit exclusions

Do not:

- change the core domain model
- remove the absence drill
- remove operator evidence
- remove staged permission confirmation
- hide legal-authority distinctions
- simplify away material warnings
- add speculative backend integrations
- introduce a dark dashboard theme
- imitate Spotify literally
- reproduce PostHog’s visual chaos
- use Ramp’s neon yellow
- use Uber’s identity as Orion’s identity
- copy Blacksmith’s triangle
- copy Atlas Labs’ mark or exact prompt surface
- copy Scale AI’s brand or defense imagery
- turn Orion into a generic rounded shadcn theme
- use gradients merely for visual interest
- add illustrations without product purpose
- claim that Orion grants legal authority
- claim that simulation proves real continuity

---

# Required implementation process

## Phase 1 — Inspect

- inspect current routes, components, tokens, and styles
- inspect existing screenshots and documentation
- run the app
- identify shared visual problems
- identify duplicated component styling
- identify high-risk shared files

## Phase 2 — Research

- inspect every official reference site
- create `docs/visual-reference-study.md`
- synthesize Orion-specific principles

## Phase 3 — Design-system architecture

- define tokens
- define surface hierarchy
- define typography
- define controls
- define component primitives
- document migration plan
- avoid editing every route independently before the foundation is stable

## Phase 4 — Implement

Suggested order:

1. tokens
2. global styles
3. shared controls
4. shell
5. Operations
6. Partners
7. Continuity
8. Settings
9. landing page
10. secondary states and responsive behavior

## Phase 5 — Run and inspect

Use the project run skill and `/run`.

Inspect every affected route in the running application.

Do not declare visual success from source code alone.

## Phase 6 — Verify

Invoke `/verify`.

Exercise:

- navigation
- search
- partner actions
- continuity scenario selection
- absence drill
- staged permission changes
- settings changes
- mobile navigation
- focus order

## Phase 7 — Review

Invoke `/code-review`.

Review specifically for:

- duplicated styles
- arbitrary token values
- accessibility regressions
- dead code
- excessive abstractions
- broken responsive behavior
- hydration issues
- type-safety regressions
- changed domain semantics
- misleading copy
- unsupported trust claims

Fix all high-severity findings and reasonable medium-severity findings.

## Phase 8 — Final validation

Run the repository’s actual equivalents of:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm check:unit
pnpm test
pnpm build
```

Skip only scripts that genuinely do not exist, and document that fact.

---

# Required artifacts

Create or update:

```text
docs/visual-reference-study.md
docs/orion-design-system.md
docs/ui-ux-changelog.md
```

`docs/orion-design-system.md` must document:

- design principles
- reference synthesis
- colors
- typography
- radii
- spacing
- shadows
- surfaces
- controls
- component patterns
- responsive rules
- accessibility rules
- examples of correct and incorrect usage

The changelog must include:

- files changed
- components added
- components removed
- visual problems fixed
- interaction improvements
- accessibility changes
- responsive changes
- remaining risks
- exact validation commands and outcomes

Capture before-and-after screenshots where the environment supports it.

---

# Final report

When complete, report:

1. research completed
2. design principles selected
3. visual-system changes
4. route-level changes
5. component architecture changes
6. accessibility results
7. responsive results
8. verification results
9. code-review results
10. commands run
11. remaining risks

Be concise, factual, and specific.

Proceed autonomously. Do not ask for confirmation unless an operation could irreversibly delete substantial user work, secrets, production data, or repository history.
