# Orion Bypass — Research and Implementation Specification

## Purpose

Design and implement **Orion Bypass**, a controlled continuity-escalation workflow for situations in which a business owner has died, is medically incapacitated, or has deliberately begun a sale or ownership-transfer process.

Bypass is **not** a mechanism that silently transfers legal ownership, bank authority, licenses, contracts, or medical information.

Bypass is an evidence-backed state machine that:

1. verifies that a qualifying event may have occurred
2. gathers confirmation from pre-designated people
3. checks the company’s governing documents and external authorizations
4. activates only the Orion permissions and workflows already authorized
5. opens a supervised preparation period for continuity, sale, or transfer
6. produces an immutable audit trail
7. routes legal acts to authorized humans and external institutions

The governing principle is:

> Orion may coordinate a transition, but it cannot manufacture legal authority.

---

# Run with Claude Code

Save this file as `orion-bypass-spec.md` in the root of `withorion_webapp`, then run:

```bash
cd ~/projects/withorion/withorion_webapp && \
claude --dangerously-skip-permissions \
  --append-system-prompt-file ./ruleset.md \
  --effort high \
  "$(cat ./orion-bypass-spec.md)"
```

Before implementation, inspect:

- `ruleset.md`
- `docs/continuity-model.md`
- `docs/ui-ux-changelog.md`
- current continuity, partner, permission, document, and audit models
- existing absence-drill behavior
- existing legal-authority disclaimers

Do not rebuild the application.

---

# Required research

Before writing production code, create `docs/bypass-research.md`.

Use current primary and authoritative sources wherever possible.

Research at least:

## Medical confirmation and privacy

- HHS guidance on HIPAA personal representatives
- HHS guidance on deceased individuals
- state-law requirements governing who may act for an incapacitated or deceased person
- minimum-necessary handling of medical confirmation
- durable powers of attorney
- health-care powers of attorney
- guardianship and conservatorship distinctions

A family member, partner, or friend is not automatically a legal personal representative. Authority generally comes from applicable law or valid legal instruments.

Orion should request only the minimum event assertion needed:

- deceased
- temporarily unable to manage business affairs
- indefinitely unable to manage business affairs
- capacity restored

Do not request diagnoses, treatment notes, or full medical records unless a later regulated workflow is explicitly designed and legally reviewed.

## Entity and ownership structure

Research how continuity differs for:

- sole proprietorship
- single-member LLC
- manager-managed LLC
- member-managed LLC
- partnership
- S corporation
- C corporation
- trust-owned business
- estate-operated business

Research:

- operating agreements
- bylaws
- shareholder agreements
- buy-sell agreements
- board resolutions
- transfer restrictions
- voting rights
- executor or administrator authority
- successor trustee authority
- new-EIN requirements where relevant
- state licenses and permits
- bank, payroll, landlord, processor, insurer, and vendor authorization

## Sale and transfer preparation

Research:

- SBA guidance on selling, transferring, or closing a business
- due-diligence preparation
- valuation inputs
- letters of intent
- asset sales versus equity sales
- employee and tax obligations
- data-room organization
- ownership-transfer approvals
- buyer qualification
- conflict-of-interest controls

## Security and fraud

Research controls against:

- forged death certificates
- falsified medical attestations
- coercion
- collusion among trusted contacts
- compromised accounts
- malicious relatives
- premature activation
- conflicting legal representatives
- revocation after capacity returns
- insider attempts to seize control

The research document must separate:

- what Orion can safely coordinate
- what requires legal documents
- what requires external counterparties
- what requires a licensed professional
- what remains jurisdiction-specific

Do not encode California-only rules as universal rules. Make jurisdiction and entity type first-class inputs.

---

# Product definition

## What Bypass means

Bypass is a **controlled exception path around owner-dependent operations**.

It allows a preconfigured continuity plan to operate when the normal owner approval path is unavailable.

It does not bypass:

- the law
- governing documents
- external account rules
- fiduciary duties
- licensing requirements
- court orders
- bank controls
- payroll-provider controls
- tax obligations
- contractual transfer restrictions

Internal mental model:

```text
Owner unavailable
→ verify event
→ verify confirmer authority
→ identify controlling documents
→ activate pre-authorized Orion controls
→ prepare transition
→ authorized humans execute legal transfer
```

---

# The three Bypass inputs

## Input A — Medical or official-event confirmation

### Death

Preferred evidence hierarchy:

1. official death record or certified death certificate
2. authorized government or institutional verification
3. executor, administrator, or attorney confirmation backed by documentation
4. temporary pending state while official evidence is being obtained

A social confirmation alone must never establish death.

### Incapacity

Preferred evidence hierarchy:

1. attestation from a licensed physician or other professional permitted by applicable law or the owner’s governing documents
2. court appointment of guardian or conservator
3. valid durable power-of-attorney activation according to its terms
4. institutionally verified incapacity determination
5. temporary emergency hold with sharply limited Orion access while evidence is reviewed

The attestation should contain only:

- verifier identity
- license or professional status
- jurisdiction
- event classification
- effective date
- expected review date, if temporary
- whether the person can currently manage business affairs
- signature and verification metadata

It should not expose diagnosis or unrelated health information.

### Planned transfer

No medical evidence is required.

The owner initiates the workflow while capable and authenticated.

Require:

- strong reauthentication
- explicit transfer intent
- selected transition type
- intended timeline
- advisor or attorney acknowledgment where configured
- cooling-off period
- revocation ability before the point of no return

## Input B — Human confirmation quorum

Possible confirmer classes:

- spouse or family member
- domestic partner
- co-owner
- board member
- business partner
- trusted employee
- designated successor
- attorney
- accountant
- insurance representative
- executor or administrator
- trustee
- Orion partner-network operator

These roles are not legally interchangeable.

Every confirmer profile must distinguish:

```text
relationship role
business role
legal role
Orion role
conflict status
verification level
```

### Quorum policy

The owner configures a quorum before an emergency.

Example:

```text
Require:
- 1 legally authorized confirmer
- plus 1 independent trusted confirmer
- plus successful medical or official-event verification
```

Alternative:

```text
2 of 3 trusted contacts
AND
1 professional verifier
AND
no active dispute
```

High-consequence transitions should require independent confirmation classes rather than several people from the same interest group.

Bad:

```text
three relatives who all inherit
```

Better:

```text
one legal representative
one independent professional
one trusted operating partner
```

Confirmers attest only to observable or authorized facts:

- the owner is unavailable
- the event is consistent with what they know
- submitted documentation appears authentic
- they understand the requested Bypass scope
- they disclose conflicts of interest
- they are not being coerced
- they understand confirmation does not grant ownership

Do not ask loved ones to diagnose incapacity.

Bypass must stop or enter disputed status when:

- confirmers disagree materially
- competing executors or agents appear
- an owner revokes while capacity is intact
- the medical attestation is withdrawn
- a court order conflicts with the workflow
- a confirmer has an undisclosed financial interest
- document authenticity is uncertain
- account compromise is suspected

## Input C — Preparation period for sale or transfer

The third input is a bounded transition phase, not merely another yes vote.

Possible objectives:

- temporary operational stewardship
- return of the owner
- family succession
- employee or operator succession
- co-owner transfer
- trust or estate administration
- third-party sale
- asset sale
- orderly closure

The preparation period must have:

- objective
- start date
- review date
- maximum duration
- responsible transition lead
- legal representative, if applicable
- scoped Orion access
- external authorizations
- milestones
- blockers
- revocation or escalation rules

Example:

```text
Transition objective: prepare a sale to an approved operator
Preparation period: 120 days
Interim operator: Mark
Legal lead: estate attorney
Family representative: Elena
Financial reviewer: CPA
Ownership remains unchanged until closing documents are executed
```

---

# Bypass state machine

Implement an explicit typed state machine:

```text
not_configured
configured
monitoring
event_reported
evidence_pending
quorum_pending
under_review
disputed
approved_limited
transition_preparation
external_authorization_pending
ready_for_execution
executed_externally
owner_restored
revoked
expired
rejected
archived
```

Key rules:

- `event_reported`: no consequential access change
- `evidence_pending`: required official, medical, legal, or owner evidence incomplete
- `quorum_pending`: required confirmer classes incomplete
- `under_review`: evidence and quorum complete, authority or fraud review remains
- `disputed`: freeze escalation and alert designated counsel or administrator
- `approved_limited`: activate only predefined temporary Orion permissions
- `transition_preparation`: bounded sale, succession, or transfer workspace active
- `external_authorization_pending`: Orion is ready, external institutions are not
- `ready_for_execution`: package ready for authorized humans
- `executed_externally`: legal transfer completed outside Orion and recorded
- `owner_restored`: temporary incapacity has ended and handback completed
- `revoked`, `expired`, `rejected`, `archived`: terminal or suspended states as applicable

---

# Activation model

Bypass must never produce one universal full-control switch.

Evaluate capabilities independently.

Possible Orion-scoped capabilities:

```text
view operating dashboard
schedule staff
contact vendors
approve refunds under a threshold
prepare payroll
submit payroll for authorized approval
view selected documents
respond to routine customers
run opening and closing procedures
prepare sale data room
invite advisors
```

Capabilities that should usually remain externally controlled:

```text
change legal ownership
add bank signatories
execute major contracts
sell business assets
borrow money
change beneficiary designations
issue equity
terminate key executives
transfer licenses
file court documents
make estate distributions
```

The UI must distinguish:

- enabled inside Orion
- prepared by Orion
- pending external authorization
- legally executed outside Orion
- prohibited

---

# Typed domain models

Create typed models for:

- `BypassPolicy`
- `BypassCase`
- `BypassEvidence`
- `BypassConfirmation`
- `QuorumRule`
- `QuorumEvaluation`
- `EventEvaluation`
- `CapabilityGrant`
- `ExternalAuthorization`
- `TransitionObjective`
- `TransitionMilestone`
- `BypassDispute`
- `OwnerRestoration`
- `BypassAuditEvent`

Use pure functions for:

- event evidence evaluation
- quorum evaluation
- capability resolution
- state-transition validation
- expiration evaluation
- conflict detection
- restoration evaluation

Do not use `any`.

Suggested policy shape:

```ts
type BypassEventType =
  | "death"
  | "temporary_incapacity"
  | "indefinite_incapacity"
  | "planned_sale"
  | "planned_transfer";

type ConfirmerClass =
  | "legal_representative"
  | "family_or_loved_one"
  | "co_owner_or_board"
  | "trusted_operator"
  | "independent_professional";

interface BypassPolicy {
  id: string;
  businessId: string;
  jurisdiction: string;
  entityType: string;
  eventTypes: BypassEventType[];
  requiredEvidence: EvidenceRequirement[];
  quorum: QuorumRule[];
  temporaryCapabilities: CapabilityGrant[];
  prohibitedCapabilities: string[];
  coolingOffPeriodHours: number;
  reviewWindowHours: number;
  maximumActivationDays: number;
  restorationPolicy: RestorationPolicy;
  disputePolicy: DisputePolicy;
  transitionTemplates: TransitionTemplate[];
  version: number;
  effectiveAt: string;
  expiresAt?: string;
}
```

Suggested evidence shape:

```ts
interface BypassEvidence {
  id: string;
  caseId: string;
  type:
    | "death_record"
    | "medical_attestation"
    | "court_order"
    | "power_of_attorney"
    | "executor_appointment"
    | "trustee_evidence"
    | "board_resolution"
    | "owner_transfer_instruction"
    | "counterparty_confirmation"
    | "other";
  status:
    | "submitted"
    | "verification_pending"
    | "verified"
    | "rejected"
    | "expired"
    | "withdrawn";
  issuerName: string;
  issuerClass: string;
  jurisdiction?: string;
  issuedAt: string;
  expiresAt?: string;
  verificationMethod: string;
  documentReference?: string;
  minimumNecessarySummary: string;
  reviewedBy?: string;
  reviewedAt?: string;
}
```

For the prototype:

- use typed deterministic mock verification
- do not imply real verification
- label mock evidence clearly
- do not store medical diagnoses
- do not store secrets
- do not upload real sensitive documents without an approved secure-storage design

---

# Quorum evaluator

Implement a pure deterministic evaluator returning:

```ts
interface QuorumEvaluation {
  satisfied: boolean;
  required: QuorumRequirementResult[];
  received: ConfirmationSummary[];
  missing: MissingConfirmation[];
  conflicts: ConfirmationConflict[];
  independenceSatisfied: boolean;
  explanation: string[];
}
```

Do not simply count confirmations.

Evaluate:

- required classes
- independence
- conflicts of interest
- duplicate interests
- verification strength
- disputes
- expiration
- governing policy version

Add tests for:

1. valid mixed-class quorum
2. several relatives but no independent confirmer
3. legal representative plus disputed family confirmation
4. expired medical evidence
5. owner revocation
6. compromised confirmer
7. planned sale initiated directly by owner
8. conflicting agents under different documents

---

# Event evaluator

Return:

```ts
interface EventEvaluation {
  eventType: BypassEventType;
  sufficientlySupported: boolean;
  evidenceUsed: string[];
  missingEvidence: string[];
  conflicts: string[];
  expiresAt?: string;
  confidence: "insufficient" | "limited" | "moderate" | "strong";
  explanation: string[];
}
```

Do not use a magical percentage.

---

# Bypass workspace

Create:

```text
/dashboard/continuity/bypass
```

Recommended sections:

## Status

Show:

- current state
- event type
- activation scope
- evidence status
- quorum status
- legal-authority status
- external authorization status
- preparation-period end date
- next action

## Evidence

Show minimum-necessary summaries.

Example:

```text
Medical incapacity attestation
Verified issuer
Effective August 3
Review required August 17
No diagnosis stored
```

## Confirmations

Show:

- confirmer
- class
- relationship
- conflict disclosure
- decision
- time
- independence status

## Temporary capabilities

Show:

- capability
- assignee
- limit
- source of authority
- start
- expiration
- external dependency

## Transition objective

Options:

- temporary operation
- prepare owner return
- family succession
- employee/operator succession
- third-party sale
- orderly closure

## Preparation checklist

- identify controlling documents
- confirm entity type
- confirm legal representative
- establish transition lead
- prepare financial statements
- organize contracts
- inventory licenses and permits
- identify key employees
- document customer and vendor concentration
- prepare asset and liability schedule
- prepare data room
- obtain valuation inputs
- identify transfer restrictions
- track buyer or successor diligence
- record required approvals
- define closing conditions
- prepare post-transfer handoff

## Blockers

Examples:

- operating agreement does not specify incapacity succession
- bank has not recognized the agent
- license cannot transfer automatically
- landlord consent required
- payroll authority missing
- ownership dispute active
- medical attestation expired

## Audit trail

Every consequential action records:

- actor
- role
- event
- previous state
- new state
- reason
- evidence references
- policy version
- timestamp
- request metadata
- manual or automated origin

---

# UX requirements

Follow `ruleset.md`.

## Consequences before status

Prefer:

> Mark can schedule staff and contact vendors, but payroll still requires the owner’s credentials.

Then show:

> Bypass: limited activation

## Explain every decision

Every evaluator result exposes:

- governing policy
- evidence used
- missing evidence
- conflicts
- next action
- expiration
- human reviewer

## No single red button

Use a staged workflow:

```text
Report event
→ submit evidence
→ collect confirmation
→ review authority
→ preview activation
→ approve limited activation
```

## Anti-coercion design

- show who benefits financially
- require conflict disclosure
- provide a private dispute path
- allow abstention
- keep private notes private
- show independent-counsel guidance
- where appropriate, hide vote totals until the confirmer acts

## Reversibility

Temporary incapacity requires restoration support.

When capacity returns:

- verify restoration according to policy
- notify active operators
- stage permission withdrawal
- preserve continuity for safe handback
- revoke temporary credentials
- record unresolved actions
- generate a handback report
- retain audit history

Death and completed sale paths are separate and not reversible in the same way.

---

# Security requirements

Treat Bypass as high risk.

Implement or model:

- strong reauthentication
- phishing-resistant MFA requirement
- step-up authentication
- dual control
- session freshness
- immutable audit events
- evidence integrity metadata
- signed policy versions
- notifications to all designated parties
- delayed activation for non-emergencies
- emergency limited mode
- anomaly-detection hooks
- rate limiting
- idempotent transitions
- replay protection
- least privilege
- automatic expiry
- manual freeze
- dispute lock
- break-glass logging
- exportable case record

For the prototype, create architecture boundaries and typed mocks. Do not claim production security where it does not exist.

Bypass must enter `disputed` or `under_review` when:

- a confirmer account was recently recovered
- an unfamiliar device submits confirmation
- evidence metadata conflicts
- the owner recently changed successors
- confirmations come from suspiciously related sessions
- a confirmer is also the proposed buyer
- the proposed operator’s compensation changes materially
- the transition heavily benefits one confirmer
- governing documents conflict
- an active court dispute is reported
- the owner recently revoked or amended the policy

These signals increase review requirements; they do not automatically declare fraud.

---

# Planned sale or transfer path

This path begins while the owner has capacity.

Require selection of:

- transfer type
- intended successor or buyer class
- desired closing window
- whether family retains economics
- whether employees participate
- interim operator
- advisory team
- valuation-method preferences
- confidentiality rules
- revocation deadline
- approval requirements

After initiation:

- show a complete preview
- notify configured advisors
- prevent immediate irreversible action
- allow revocation
- require reauthentication

Orion may:

- organize documents
- model transition scenarios
- track diligence
- maintain tasks
- model profit-sharing or seller-financing scenarios
- collect approvals
- prepare handoff plans
- coordinate operator readiness
- identify blockers

Orion must not:

- determine legal fairness
- execute ownership transfer
- issue equity
- sign purchase agreements
- change bank ownership
- file regulatory transfers
- make tax conclusions

Execution occurs through authorized legal and financial channels.

Orion records:

- signed-document references
- closing date
- authorized signers
- external confirmations
- resulting ownership structure
- post-close obligations
- transition-support period

---

# Medical incapacity path

## Temporary emergency mode

If urgent evidence exists but quorum is incomplete, allow only narrowly configured emergency mode.

Possible capabilities:

- view procedures
- contact staff
- publish schedules
- contact emergency vendors
- prepare payroll information
- preserve records

Prohibited by default:

- ownership changes
- new debt
- major contracts
- large transfers
- equity actions
- sale commitments

Emergency mode must:

- expire quickly
- notify all designated parties
- require continuing review
- freeze automatically if disputed

Temporary incapacity must have a review date.

At review:

- renew evidence
- restore owner
- extend limited activation
- escalate to longer-term legal process
- begin transition preparation

Do not allow indefinite activation based on stale medical confirmation.

---

# Death path

Death verification and authority verification are separate.

A death certificate may establish the fact of death. It does not establish who may control the company.

Separately determine:

- executor or administrator
- trustee
- surviving owner
- board authority
- operating-agreement rules
- buy-sell terms
- estate ownership
- external counterparties

The UI must say:

> Death has been verified. Authority to manage or transfer the business is still being established.

Never:

> Ownership transferred because death was confirmed.

---

# State-transition rules

Create an explicit transition table.

Every transition specifies:

- allowed source states
- target state
- permitted actor classes
- evidence required
- quorum required
- policy constraints
- side effects
- notifications
- audit event
- reversal behavior

Invalid transitions fail closed.

Examples:

```text
event_reported → evidence_pending
allowed: reporter, system

evidence_pending → quorum_pending
allowed: reviewer
requires: event evidence sufficiently supported

quorum_pending → under_review
allowed: system
requires: quorum satisfied

under_review → approved_limited
allowed: authorized reviewer class
requires: no dispute, capabilities pre-authorized

approved_limited → transition_preparation
allowed: legal representative or valid owner instruction
requires: transition objective and preparation period

approved_limited → owner_restored
allowed: restoration reviewer
requires: restoration evidence
```

---

# Seed scenario: Tom’s Hot Links

## People

### Tom

- founder and current owner
- configured Bypass
- entity type represented in mock data
- designated trusted and legal contacts

### Mark

- best employee
- general manager
- future-operator candidate
- eligible for limited operational authority
- possible successor
- disclosed financial interest

### Elena

- family representative
- wants continued family income
- does not automatically hold management authority

### Attorney

- verifies governing documents and representative authority

### Accountant

- independent professional confirmer
- validates financial-transition readiness, not medical incapacity

## Example incapacity case

- licensed physician submits minimal attestation
- Elena confirms Tom is unavailable
- attorney confirms durable-power and operating-agreement requirements
- Mark is activated for scheduling, vendors, refunds under a threshold, and daily operation
- payroll and bank changes remain externally pending
- preparation period is 30 days
- review occurs in 14 days
- no ownership changes occur

## Example death case

- official death evidence is verified
- Elena confirms family awareness
- executor authority remains pending
- Mark receives only pre-authorized interim operating capabilities
- succession or sale cannot reach execution until representative and governing-document authority are established

## Example planned transfer

- Tom initiates a possible transfer to Mark
- family-profit participation scenarios are modeled
- Mark’s contribution record is shown as evidence
- Orion does not decide the share
- attorney and tax advisor review scenarios
- 120-day preparation period begins
- ownership changes only after external documents are executed

---

# Testing requirements

Add deterministic tests for:

## Evidence

- valid death evidence
- death report without official evidence
- valid temporary incapacity evidence
- expired incapacity evidence
- withdrawn medical attestation
- planned transfer initiated by authenticated owner

## Quorum

- valid independent quorum
- non-independent confirmer set
- missing legal representative
- active dispute
- conflict of interest
- abstention
- revoked confirmation

## State machine

- valid transitions
- invalid skip over review
- duplicate transition request
- expired activation
- disputed freeze
- owner restoration
- completed external transfer

## Capabilities

- least-privilege grant
- prohibited ownership capability
- external authorization pending
- automatic expiry
- restoration revocation

## UI

- no single-click full activation
- consequences shown before status
- evidence explanations available
- medical diagnosis never rendered
- legal-authority distinction visible
- keyboard and screen-reader flow
- mobile layout without horizontal overflow

---

# Required boundaries

Do not:

- implement real medical-record ingestion
- claim HIPAA compliance without a full compliance program
- store real death certificates in local storage
- grant legal authority
- transfer ownership
- connect real bank accounts
- issue equity
- make legal conclusions
- make medical determinations
- let loved ones diagnose incapacity
- equate death verification with successor authority
- encode one jurisdiction as universal
- use a generic AI score to approve activation
- create irreversible automatic activation

Build a credible, typed, auditable prototype and architecture.

---

# Required artifacts

Create or update:

```text
docs/bypass-research.md
docs/bypass-domain-model.md
docs/bypass-security-model.md
docs/ui-ux-changelog.md
```

`docs/bypass-domain-model.md` must include:

- terminology
- state machine
- transition table
- evidence model
- quorum model
- capability model
- death path
- incapacity path
- planned-transfer path
- restoration path
- dispute path
- jurisdiction boundaries

`docs/bypass-security-model.md` must include:

- threat model
- assets
- actors
- trust boundaries
- attack scenarios
- controls
- unresolved production requirements
- incident-response behavior

---

# Validation

Run available repository equivalents of:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm check:unit
pnpm test
pnpm build
```

Run the app and verify affected routes at:

- 1440px
- 1024px
- 768px
- 390px
- 360px

Use `/debug` for unexplained failures.

Use `/verify` after implementation.

Use `/code-review` on the final diff and fix all high-severity issues and reasonable medium-severity issues introduced by the work.

---

# Final report

Report:

1. authoritative sources researched
2. legal and medical boundaries identified
3. state machine implemented
4. evidence and quorum logic implemented
5. security controls modeled
6. routes and components added
7. tests added
8. accessibility and responsive results
9. exact validation results
10. production requirements intentionally left unresolved

Proceed autonomously.

Do not stop at research or a written design. Implement the typed prototype, tests, UI, documentation, and validation.

Do not ask for confirmation unless an action could irreversibly destroy substantial existing work, secrets, production data, or repository history.
