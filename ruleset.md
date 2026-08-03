# Orion Human Interface Standard (OHIS)

> Every UI decision must be justified by established human-computer interaction research. If a design violates one of these principles, document the rationale before implementing it.

## Purpose

Orion should feel:

- calm
- trustworthy
- operational
- precise
- human
- fast
- understandable under pressure

The interface should help business owners:

1. understand what is happening
2. recognize what matters
3. know what to do next
4. act with confidence
5. verify what changed

Every design decision must support those outcomes.

---

# Tier 1 — Fundamental Laws

## 1. Fitts’s Law

Interactive targets must be large enough and close enough to minimize movement time.

Apply to:

- primary calls to action
- sidebar navigation
- partner actions
- emergency actions
- mobile controls

Requirements:

- minimum target size: `44 × 44px`
- destructive actions must be visually separated
- primary actions should appear in consistent locations
- urgent actions should remain close to the user’s current focus

Avoid:

- tiny icon-only controls
- cramped action rows
- difficult touch targets
- frequently used actions hidden in overflow menus

---

## 2. Hick’s Law

More choices increase decision time.

Every screen should answer:

> What is the next thing I should do?

Requirements:

- one primary action
- no more than two visible secondary actions
- remaining actions belong in an overflow menu or progressive disclosure layer

Avoid:

- multiple equally weighted buttons
- oversized action toolbars
- option paralysis
- exposing advanced controls before they are needed

---

## 3. Miller’s Law

People process information more effectively when it is grouped into a limited number of meaningful chunks.

Instead of presenting eighteen unrelated statistics, group them into concepts such as:

- business health
- people
- continuity
- financial risk
- operations
- upcoming obligations

Requirements:

- organize information into meaningful groups
- limit simultaneous high-level concepts
- reduce visual fragmentation
- use section headings that describe user intent

---

## 4. Jakob’s Law

Users spend most of their time in other software and expect Orion to behave similarly.

Use familiar interaction patterns for:

- tables
- search
- filters
- dialogs
- tabs
- command palettes
- forms
- navigation
- notifications
- bulk actions

Innovation should happen in Orion’s workflows and domain model, not in basic controls.

---

## 5. Tesler’s Law

Every system contains irreducible complexity.

Do not pretend complexity does not exist. Place it at the appropriate layer.

Beginner view:

```text
Assign backup operator
```

Advanced view:

```text
Permission inheritance
Escalation windows
Authority matrices
Counterparty authorization
```

Requirements:

- use progressive disclosure
- provide sensible defaults
- preserve access to expert controls
- avoid forcing advanced configuration on first use

---

## 6. Occam’s Razor

Prefer the simplest interface that correctly solves the problem.

When multiple UI solutions are viable:

1. choose the simpler interaction
2. reduce steps
3. remove unnecessary concepts
4. preserve clarity over novelty

Do not add UI merely because the data exists.

---

## 7. Pareto Principle

Optimize first for the small number of workflows that create most user value.

Primary Orion workflows:

- review business risks
- assign a backup operator
- confirm partner availability
- run an absence drill
- document a critical procedure
- resolve an authorization gap
- test a continuity plan

Everything else is secondary until these workflows are excellent.

---

# Tier 2 — Cognitive Psychology

## 8. Gestalt Principles

### Proximity

Related items must appear close together.

### Similarity

Controls with the same function should look and behave consistently.

### Common Region

A container should represent one coherent concept.

### Continuity

Alignment should guide the eye naturally through the page.

### Figure–Ground

Primary information must be visually distinct from supporting detail.

### Closure

Use clear grouping and boundaries without over-boxing every element.

Requirements:

- do not scatter related information
- avoid arbitrary card groupings
- preserve alignment across sections
- use whitespace to indicate hierarchy

---

## 9. Von Restorff Effect

Important items should stand out from their surroundings.

Use emphasis only for:

- the primary action
- critical risk
- successful completion
- active continuity events
- material deadlines

If everything is highlighted, nothing is highlighted.

---

## 10. Peak–End Rule

Users judge an experience largely by its most intense moment and its ending.

Design onboarding, drills, and critical workflows to end with a meaningful outcome.

Prefer:

> Northstar now has one-day owner-absence coverage.

Avoid:

> Step 6 completed.

The ending should communicate achieved value, not merely task completion.

---

## 11. Zeigarnik Effect

People remember unfinished tasks.

Use this to support:

- onboarding
- continuity setup
- documentation
- operator preparation
- authorization reviews

Prefer:

> 2 tasks remaining

Avoid:

> Setup incomplete

Show concrete progress and the next unfinished step.

---

## 12. Goal-Gradient Effect

People increase effort as they approach completion.

Prefer:

> 84% complete — one more document is needed.

Avoid:

> Four documents are missing.

Use progress indicators only when completion is meaningful and honestly measurable.

---

## 13. Serial Position Effect

People remember the first and last items most strongly.

Requirements:

- place the most critical item first
- place confirmation or outcome last
- do not bury urgent actions in the middle of long lists
- order risks by consequence, not creation time

---

## 14. Cognitive Load Theory

Reduce unnecessary mental effort.

Requirements:

- prefer recognition over recall
- expose only relevant controls
- use plain-language labels
- retain context across steps
- keep calculations and legal distinctions explainable

Avoid:

- dense paragraphs
- unexplained acronyms
- mixed interaction models
- large forms without grouping
- forcing users to remember prior values

---

# Tier 3 — Interaction Heuristics

## 15. Nielsen’s Ten Usability Heuristics

Every feature must satisfy:

1. visibility of system status
2. match between system and the real world
3. user control and freedom
4. consistency and standards
5. error prevention
6. recognition rather than recall
7. flexibility and efficiency of use
8. aesthetic and minimalist design
9. help users recognize, diagnose, and recover from errors
10. help and documentation

Any deliberate violation must be documented.

---

## 16. Norman’s Interaction Principles

Every interaction must provide:

- affordance
- signifier
- feedback
- mapping
- constraint
- consistency
- discoverability

If an interaction lacks these properties, redesign or remove it.

---

## 17. Doherty Threshold

The interface should acknowledge user input within approximately `400ms`.

When a full result takes longer:

- show immediate visual feedback
- preserve the user’s action
- display progress
- provide optimistic updates only when reversible
- explain delays for consequential actions

Never leave the user uncertain whether an action was received.

---

## 18. Law of Prägnanz

People perceive complex visual structures in the simplest possible form.

Requirements:

- remove nonessential decoration
- use clear grouping
- avoid competing visual patterns
- prefer simple shapes and consistent alignment
- reduce ambiguity in status and hierarchy

---

## 19. Aesthetic–Usability Effect

People often perceive polished interfaces as easier to use.

Invest in:

- typography
- spacing
- alignment
- consistency
- responsive behavior
- meaningful micro-interactions

Do not substitute decoration for usability.

---

## 20. Postel’s Law

Be conservative in what Orion outputs and tolerant in what it accepts.

Apply to:

- search
- date and time input
- partner matching
- imported documents
- rule creation
- natural-language commands

The system should accept reasonable variations while producing clear, predictable results.

---

# Tier 4 — Information Architecture

## 21. Progressive Disclosure

Reveal complexity in stages:

```text
simple
→ intermediate
→ advanced
```

Do not expose enterprise-level configuration immediately.

Use:

- expandable detail
- drawers
- secondary pages
- advanced sections
- contextual help
- role-based visibility

---

## 22. Recognition Over Recall

Do not require users to remember:

- IDs
- partner names
- rule syntax
- prior settings
- authority limits
- document locations
- continuity states

Always surface relevant context at the point of action.

---

## 23. Information Scent

Every interactive element should clearly indicate what will happen next.

A user should not need to ask:

> What happens if I click this?

Use specific labels such as:

- Assign backup operator
- Review payroll authority
- Run one-day absence drill
- Confirm partner availability

Avoid vague labels such as:

- Manage
- Explore
- Continue
- Learn more
- Configure

---

## 24. Three-Click Rule as a Diagnostic, Not a Law

Frequently used actions should be reachable quickly, but do not flatten the product merely to meet an arbitrary click count.

Use this as a diagnostic:

- urgent actions: one click
- common workflows: one to three steps
- advanced settings: deeper navigation is acceptable

Optimize for clarity, not minimum clicks alone.

---

## 25. One Purpose Per Screen

Each primary route should have one dominant job.

### Overview

Understand current business state and resolve immediate risks.

### Partners

Discover, evaluate, and develop trusted operators.

### Continuity

Prepare and test owner-absence plans.

### Documents

Prepare the information needed for handoff.

### Activity

Understand what changed, who changed it, and why.

### Settings

Configure business, team, billing, integrations, and security.

---

## 26. Principle of Least Effort

Users will choose the path requiring the least perceived effort.

Therefore:

- make safe defaults easy
- minimize unnecessary typing
- prefill known data
- recommend the next action
- allow bulk resolution where appropriate
- never make risky actions easier than safe actions

---

# Tier 5 — Visual Hierarchy

## 27. Visual Hierarchy Principle

Every page should communicate, in order:

1. page purpose
2. current state
3. primary risk or opportunity
4. recommended action
5. supporting detail

A user should understand the page within five seconds.

---

## 28. One Primary Action Rule

Each screen should have one dominant action.

Requirements:

- one visually primary action
- no more than two secondary actions
- remaining actions in overflow or contextual menus
- destructive actions separated from constructive ones

---

## 29. Signal-to-Noise Ratio

Maximize meaningful information and minimize decorative or redundant elements.

Remove:

- repeated scores
- duplicate labels
- unnecessary badges
- empty cards
- decorative charts
- low-value status widgets

Every visible element must contribute to understanding or action.

---

## 30. White Space Principle

Whitespace should improve comprehension, not create emptiness.

Use more space between:

- distinct concepts
- major sections
- high-risk decisions

Use less space within:

- related metrics
- lists
- forms
- repeated records

Do not stretch small amounts of content across the full viewport.

---

## 31. Content Width Principle

Use deliberate maximum widths.

Recommended:

- reading content: `720px`
- forms: `760px–900px`
- standard dashboards: `1200px–1360px`
- wide tables and matrices: full available width

Do not allow short text or forms to span excessively wide screens.

---

## 32. Consistency Principle

The same state, action, and object must look and behave consistently throughout Orion.

Examples:

- “Pending” always uses the same visual treatment
- partner stages use the same order and labels
- all primary actions use the same button hierarchy
- risk severity is consistent across pages
- date formatting is standardized

---

# Tier 6 — Components and Layout

## 33. Cards Must Represent Coherent Concepts

Every card must contain one meaningful unit.

Use cards for:

- people
- major summaries
- scenarios
- actionable risk modules

Do not use cards as the default wrapper for every block of content.

---

## 34. Avoid Nested Containers

Avoid structures such as:

```text
Card
  Card
    Panel
      Badge
```

Prefer one clear surface with internal hierarchy.

Nested containers increase visual noise and weaken grouping.

---

## 35. Tables for Comparison, Cards for Identity

Use tables when users need to compare:

- permissions
- risks
- documents
- operators
- expiration dates
- financial limits

Use cards when users need to recognize:

- people
- scenarios
- summaries
- recommendations

---

## 36. Drawers for Context, Pages for Depth

Use a drawer when:

- the user should retain current context
- the task is brief
- the information is secondary

Use a full page when:

- the workflow is substantial
- the user must compare evidence
- the state should be linkable
- the user will spend meaningful time there

---

## 37. Modals for Focused Decisions

Use modals only for:

- confirmation
- short forms
- destructive actions
- narrow decisions

Do not place large workflows or complex evidence reviews inside modals.

---

## 38. Badges Must Be Sparse and Semantic

Use badges only for:

- status
- urgency
- availability
- relationship stage
- explicit classifications

Do not turn every metadata field into a pill.

---

# Tier 7 — Forms and Data Entry

## 39. Ask Only What Is Necessary

Every form field must support a current user outcome.

Do not collect speculative data merely because it may be useful later.

---

## 40. Group Fields by User Mental Model

Good groups:

- business basics
- coverage
- financial authority
- emergency contacts
- partner readiness

Avoid grouping fields according to database tables or internal services.

---

## 41. Labels Must Remain Visible

Place labels above inputs.

Do not rely on placeholders as labels.

---

## 42. Explain Sensitive Fields

For financial, legal, identity, or authority fields, explain:

- why Orion needs the information
- how it will be used
- who can view it
- whether it can be changed later

---

## 43. Error Prevention Over Error Messaging

Prevent errors wherever possible through:

- constraints
- sensible defaults
- previews
- validation
- disabled impossible states
- conflict detection
- confirmation for consequential actions

Do not rely only on post-error messages.

---

## 44. Preserve User Input

Never erase user input because of:

- validation failure
- navigation
- temporary network failure
- accidental modal closure
- session timeout where recovery is feasible

---

## 45. Multi-Step Workflow Visibility

Onboarding and continuity setup must show:

- current step
- completed steps
- remaining steps
- ability to return
- saved state
- expected outcome

---

# Tier 8 — Actions and Feedback

## 46. Visibility of System Status

Every action must produce visible feedback.

After an action, show:

- what changed
- whether it succeeded
- when it occurred
- who initiated it
- how to undo it where possible

Example:

> Marcus was assigned as primary operator. Undo

---

## 47. Optimistic UI Constraint

Use optimistic updates only for reversible, low-risk actions.

Appropriate:

- save
- follow
- connect
- mark complete
- dismiss

Require confirmed server responses for:

- permissions
- authority changes
- continuity activation
- financial limits
- destructive actions

---

## 48. Distinguish Draft, Save, Validate, Test, and Activate

A continuity plan may be:

- draft
- saved
- validated
- tested
- active
- paused
- expired

Do not imply that saving a configuration activates it.

---

## 49. Destructive Action Clarity

Confirmation dialogs must state the consequence.

Avoid:

> Are you sure?

Prefer:

> Removing Marcus will leave Northstar without a primary backup operator.

---

## 50. Undo Principle

Provide undo for reversible actions such as:

- removing a connection
- changing a label
- dismissing an alert
- archiving a document
- reordering priorities

---

# Tier 9 — Motion and Spatial Behavior

## 51. Motion Must Explain

Animation should communicate:

- continuity
- transition
- delegation
- activation
- hierarchy
- relationship between states

Do not animate for decoration alone.

---

## 52. Object Permanence

Objects should not disappear or reappear without explanation.

Panels, drawers, cards, and status changes should transition predictably.

---

## 53. Spatial Memory

Navigation, primary actions, and critical controls should remain in stable positions across pages.

Avoid moving controls unpredictably between states.

---

## 54. Reduced Motion

Respect `prefers-reduced-motion`.

All essential state changes must remain understandable without animation.

---

# Tier 10 — Accessibility

## 55. WCAG 2.2 AA

All production UI must meet or exceed WCAG 2.2 AA.

---

## 56. Touch Accessibility

Minimum interactive target size:

```text
44 × 44px
```

---

## 57. Keyboard-First Access

All functionality must be usable without a mouse.

Requirements:

- logical tab order
- visible focus states
- keyboard-accessible dialogs
- skip links
- command palette access
- no keyboard traps

---

## 58. Color Independence

Never communicate state through color alone.

Use:

- text
- iconography
- labels
- shapes
- position
- patterns

---

## 59. Accessible Data Visualization

Charts and scores must include:

- text alternatives
- labels
- summaries
- keyboard access where interactive
- explanations of calculation and uncertainty

---

# Tier 11 — Orion-Specific Rules

## 60. Continuity-First Principle

Every major screen should help answer:

> If the owner became unavailable today, what happens?

---

## 61. Trust Through Evidence

Never display terms such as:

- trusted
- verified
- qualified
- ready

without explaining the evidence.

Prefer:

- completed three supervised shifts
- confirmed availability yesterday
- payroll training completed
- two references approved
- no unresolved incidents

---

## 62. Time Is a First-Class Object

Every important entity should expose relevant temporal context:

- created
- updated
- last reviewed
- last confirmed
- effective date
- expiration
- next action
- response time
- availability window
- history

---

## 63. Every Risk Must Have an Action

Avoid:

> Weekend coverage: Low

Prefer:

> Weekend coverage has no assigned backup closer.

Action:

> Assign backup closer

Expected effect:

> Estimated readiness improvement: +9 points

---

## 64. Explainable AI Principle

Every AI recommendation must include:

- evidence
- confidence
- assumptions
- missing information
- human approval action

AI may recommend, summarize, rank, or explain.

AI must not silently:

- grant authority
- assign ownership
- change compensation
- activate continuity
- approve expenses
- declare legal conclusions
- declare someone qualified

---

## 65. Access Is Not Authority

Orion must clearly distinguish:

- application access
- operational responsibility
- external account access
- legal authority
- financial approval authority

A UI permission must never imply that Orion overrides external legal or contractual requirements.

---

## 66. Internal Employees Are First-Class Operator Candidates

Exceptional employees should be represented as potential future operators.

Their profiles should show:

- demonstrated operating experience
- supervised owner-absence shifts
- training completed
- unresolved capability gaps
- progression milestones
- readiness evidence

Avoid reducing internal candidates to ordinary employee records.

---

## 67. Continuity Must Be Tested

Plans should not be considered reliable merely because they are documented.

Every plan should expose:

- last test date
- test duration
- owner interventions
- blockers
- unresolved dependencies
- follow-up actions

---

## 68. Consequences Before Scores

Lead with the practical consequence, then show the score.

Prefer:

> Northstar can operate for approximately one day without owner intervention.

Then show:

> Readiness: 82%

Avoid leading with an unexplained percentage.

---

# Tier 12 — Required UX Validation

For every major screen or workflow, include an internal design review.

```md
## UX validation

- [ ] Fitts’s Law
- [ ] Hick’s Law
- [ ] Miller’s Law
- [ ] Jakob’s Law
- [ ] Tesler’s Law
- [ ] Gestalt principles
- [ ] Von Restorff effect
- [ ] Cognitive load theory
- [ ] Nielsen heuristics
- [ ] Norman principles
- [ ] Doherty threshold
- [ ] Progressive disclosure
- [ ] Recognition over recall
- [ ] Information scent
- [ ] WCAG 2.2 AA
- [ ] Orion continuity-first principle
- [ ] Orion trust-through-evidence principle
- [ ] Orion explainable-AI principle

### Tradeoffs

Document any intentional violations, constraints, or compromises.
```

---

# Definition of Exceptional Orion UI/UX

A screen is exceptional only when:

1. its purpose is immediately clear
2. the current state is visible
3. the most important risk is obvious
4. the next action is specific
5. trust claims are evidence-based
6. consequential actions remain under human control
7. scores are explainable
8. complexity is progressively disclosed
9. feedback is immediate and reversible where possible
10. the interface remains usable under stress
11. accessibility is built in rather than added later
12. the product helps the business become less dependent on one person
