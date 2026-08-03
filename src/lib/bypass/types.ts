/**
 * Orion Bypass — typed domain model.
 *
 * Bypass is a controlled exception path around owner-dependent operations. It
 * activates Orion permissions the owner already authorized, and it prepares a
 * transition. It never creates legal authority: see docs/bypass-research.md.
 *
 * Everything here is pure data. All decisions live in ./evaluate.ts (evidence,
 * quorum, capabilities, restoration) and ./machine.ts (state transitions).
 */

/* ------------------------------------------------------------------ events */

export type BypassEventType =
  | "death"
  | "temporary_incapacity"
  | "indefinite_incapacity"
  | "planned_sale"
  | "planned_transfer";

export const EVENT_TYPE_LABELS: Record<BypassEventType, string> = {
  death: "Death",
  temporary_incapacity: "Temporarily unable to manage business affairs",
  indefinite_incapacity: "Indefinitely unable to manage business affairs",
  planned_sale: "Planned sale",
  planned_transfer: "Planned ownership transfer",
};

/**
 * Wording matters more here than anywhere else in the product. Orion asks for
 * an assertion about *business affairs*, never a medical judgement — HIPAA
 * personal-representative guidance and UPOAA §109 both put that determination
 * with a defined verifier class, not with the people who love the owner.
 */
export const EVENT_TYPE_QUESTION: Record<BypassEventType, string> = {
  death: "The owner has died.",
  temporary_incapacity:
    "The owner cannot manage business affairs right now, and is expected to recover.",
  indefinite_incapacity:
    "The owner cannot manage business affairs, with no expected recovery date.",
  planned_sale: "The owner is preparing to sell the business.",
  planned_transfer: "The owner is preparing to transfer ownership.",
};

/* ------------------------------------------------------------------ states */

export const BYPASS_STATES = [
  "not_configured",
  "configured",
  "monitoring",
  "event_reported",
  "evidence_pending",
  "quorum_pending",
  "under_review",
  "disputed",
  "approved_limited",
  "transition_preparation",
  "external_authorization_pending",
  "ready_for_execution",
  "executed_externally",
  "owner_restored",
  "revoked",
  "expired",
  "rejected",
  "archived",
] as const;
export type BypassState = (typeof BYPASS_STATES)[number];

export const STATE_LABELS: Record<BypassState, string> = {
  not_configured: "Not configured",
  configured: "Configured",
  monitoring: "Monitoring",
  event_reported: "Event reported",
  evidence_pending: "Evidence pending",
  quorum_pending: "Confirmations pending",
  under_review: "Under review",
  disputed: "Disputed — frozen",
  approved_limited: "Limited activation",
  transition_preparation: "Transition preparation",
  external_authorization_pending: "Waiting on outside authorization",
  ready_for_execution: "Ready for execution",
  executed_externally: "Executed outside Orion",
  owner_restored: "Owner restored",
  revoked: "Revoked",
  expired: "Expired",
  rejected: "Rejected",
  archived: "Archived",
};

/**
 * Consequence before status (§68). Each sentence says what is true for the
 * business right now — the state name is the label underneath it, never the
 * headline.
 */
export const STATE_CONSEQUENCE: Record<BypassState, string> = {
  not_configured:
    "If you became unavailable today, nobody would gain any access. Every decision would wait for you.",
  configured:
    "A bypass plan exists but is not watching for anything. Nothing would start on its own.",
  monitoring:
    "Orion is watching for a qualifying event. No access has changed and nothing is active.",
  event_reported:
    "An event has been reported. Nothing has changed yet — reporting alone never moves access.",
  evidence_pending:
    "Orion is waiting on the records that establish the event. Only emergency access can open until they arrive.",
  quorum_pending:
    "The event is supported. Orion is waiting on the people you designated to confirm.",
  under_review:
    "Evidence and confirmations are in. A human reviewer is checking authority and conflicts before anything opens.",
  disputed:
    "Escalation is frozen because the people involved disagree. Nothing further will open until it is resolved.",
  approved_limited:
    "Your operator has the day-to-day access you pre-authorized. Ownership, banking and payroll authority are unchanged.",
  transition_preparation:
    "A bounded preparation period is running. Ownership has not changed and will not change inside Orion.",
  external_authorization_pending:
    "Orion has done what it can. Banks, payroll, landlords or licensing boards have not authorized their side yet.",
  ready_for_execution:
    "The package is complete. Authorized people can now execute the legal steps outside Orion.",
  executed_externally:
    "The legal transfer completed outside Orion and has been recorded here for the audit trail.",
  owner_restored:
    "The owner is back. Temporary access has been withdrawn and the handback is recorded.",
  revoked: "Bypass was revoked. No temporary access remains.",
  expired:
    "The activation window ran out. Temporary access has closed automatically.",
  rejected: "The reported event was not supported. No access was opened.",
  archived: "This case is closed and kept for the record.",
};

/** States in which any temporary Orion capability may be live. */
export const ACTIVE_STATES: readonly BypassState[] = [
  "approved_limited",
  "transition_preparation",
  "external_authorization_pending",
  "ready_for_execution",
];

/** Terminal states — no outbound transitions except archival. */
export const TERMINAL_STATES: readonly BypassState[] = [
  "executed_externally",
  "revoked",
  "expired",
  "rejected",
  "archived",
];

/* ------------------------------------------------------------------ people */

export type ConfirmerClass =
  | "legal_representative"
  | "family_or_loved_one"
  | "co_owner_or_board"
  | "trusted_operator"
  | "independent_professional";

export const CONFIRMER_CLASS_LABELS: Record<ConfirmerClass, string> = {
  legal_representative: "Legal representative",
  family_or_loved_one: "Family or loved one",
  co_owner_or_board: "Co-owner or board",
  trusted_operator: "Trusted operator",
  independent_professional: "Independent professional",
};

/**
 * Financial interest is the anti-coercion primitive. CFPB and FinCEN both put
 * the trusted person at the centre of elder financial exploitation, so a
 * confirmer who benefits is not a control — counting three of them is the
 * attack, not the defence.
 */
export type FinancialInterest =
  | "none"
  | "inherits"
  | "proposed_operator"
  | "proposed_buyer"
  | "compensated_advisor"
  | "undisclosed";

export const FINANCIAL_INTEREST_LABELS: Record<FinancialInterest, string> = {
  none: "No financial interest disclosed",
  inherits: "Stands to inherit",
  proposed_operator: "Proposed interim operator",
  proposed_buyer: "Proposed buyer",
  compensated_advisor: "Paid advisor to the business",
  undisclosed: "Conflict not yet disclosed",
};

/** Identity assurance behind a confirmation, in NIST SP 800-63B terms. */
export type VerificationLevel =
  "unverified" | "email" | "identity_document" | "phishing_resistant_mfa";

export const VERIFICATION_ORDER: Record<VerificationLevel, number> = {
  unverified: 0,
  email: 1,
  identity_document: 2,
  phishing_resistant_mfa: 3,
};

export const VERIFICATION_LABELS: Record<VerificationLevel, string> = {
  unverified: "Not verified",
  email: "Email link only",
  identity_document: "Identity document checked",
  phishing_resistant_mfa: "Security key (phishing-resistant)",
};

export type ConfirmationDecision =
  "pending" | "confirmed" | "declined" | "abstained" | "withdrawn";

/**
 * Signals that raise the review bar. None of them declares fraud — they move a
 * case toward `under_review` or `disputed` and require a human.
 */
export type ConfirmationSignal =
  | "recent_account_recovery"
  | "unfamiliar_device"
  | "related_session_origin"
  | "recent_successor_change"
  | "confirmer_is_proposed_buyer"
  | "evidence_metadata_conflict";

export const SIGNAL_LABELS: Record<ConfirmationSignal, string> = {
  recent_account_recovery: "Account was recovered in the last 30 days",
  unfamiliar_device: "Submitted from a device Orion has not seen before",
  related_session_origin:
    "Submitted from the same network as another confirmation",
  recent_successor_change: "Owner changed successors shortly before the report",
  confirmer_is_proposed_buyer: "This confirmer is also the proposed buyer",
  evidence_metadata_conflict: "Submitted document metadata does not agree",
};

export interface BypassConfirmation {
  id: string;
  caseId: string;
  confirmerName: string;
  confirmerClass: ConfirmerClass;
  /** The four role axes are never interchangeable — see docs/bypass-domain-model.md. */
  relationshipRole: string;
  businessRole: string | null;
  legalRole: string | null;
  orionRole: string | null;
  financialInterest: FinancialInterest;
  /**
   * Who this person's interests move with. Two confirmers in the same group
   * count once toward independence however many people they are.
   */
  interestGroup: string;
  decision: ConfirmationDecision;
  attestedAt: string | null;
  verificationLevel: VerificationLevel;
  /** "I am not being pressured to confirm this." */
  coercionAttested: boolean;
  /** "I understand this grants no ownership and no legal authority." */
  scopeAcknowledged: boolean;
  /** Visible to the reviewer only. Never rendered to other confirmers. */
  privateNote: string | null;
  signals: ConfirmationSignal[];
  policyVersion: number;
}

/* ---------------------------------------------------------------- evidence */

export type BypassEvidenceType =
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

export const EVIDENCE_TYPE_LABELS: Record<BypassEvidenceType, string> = {
  death_record: "Official record of death",
  medical_attestation: "Capacity attestation",
  court_order: "Court order",
  power_of_attorney: "Power of attorney",
  executor_appointment: "Executor or administrator appointment",
  trustee_evidence: "Successor trustee evidence",
  board_resolution: "Board resolution",
  owner_transfer_instruction: "Owner's transfer instruction",
  counterparty_confirmation: "Outside institution confirmation",
  other: "Other document",
};

export type EvidenceStatus =
  | "submitted"
  | "verification_pending"
  | "verified"
  | "rejected"
  | "expired"
  | "withdrawn";

export const EVIDENCE_STATUS_LABELS: Record<EvidenceStatus, string> = {
  submitted: "Submitted",
  verification_pending: "Verification pending",
  verified: "Verified",
  rejected: "Rejected",
  expired: "Expired",
  withdrawn: "Withdrawn",
};

/**
 * Who issued the document. UPOAA §109 makes this decisive: impairment is
 * verified by a physician or licensed psychologist, unavailability by an
 * attorney, judge or government official. They are not substitutes.
 */
export type IssuerClass =
  | "licensed_physician"
  | "licensed_psychologist"
  | "attorney"
  | "judge_or_court"
  | "government_official"
  | "vital_records_office"
  | "financial_institution"
  | "trustee"
  | "executor_or_administrator"
  | "board"
  | "owner"
  | "other";

export const ISSUER_CLASS_LABELS: Record<IssuerClass, string> = {
  licensed_physician: "Licensed physician",
  licensed_psychologist: "Licensed psychologist",
  attorney: "Attorney",
  judge_or_court: "Court",
  government_official: "Government official",
  vital_records_office: "Vital records office",
  financial_institution: "Financial institution",
  trustee: "Trustee",
  executor_or_administrator: "Executor or administrator",
  board: "Board",
  owner: "Owner",
  other: "Other",
};

export interface BypassEvidence {
  id: string;
  caseId: string;
  type: BypassEvidenceType;
  status: EvidenceStatus;
  issuerName: string;
  issuerClass: IssuerClass;
  jurisdiction?: string;
  issuedAt: string;
  expiresAt?: string;
  /**
   * Prototype only: every value here is a deterministic mock. Nothing in this
   * repository performs real verification against any registry.
   */
  verificationMethod: string;
  documentReference?: string;
  /**
   * The ONLY medical text Orion stores or renders. Structured, dated, and free
   * of diagnosis, treatment, and prognosis by construction.
   */
  minimumNecessarySummary: string;
  reviewedBy?: string;
  reviewedAt?: string;
  /** True when the record is illustrative seed data, surfaced in the UI. */
  mock: boolean;
}

/* ---------------------------------------------------------- capabilities */

export type BypassCapability =
  /* Capabilities Orion can genuinely operate. */
  | "view_dashboard"
  | "schedule_staff"
  | "contact_vendors"
  | "approve_refunds"
  | "run_procedures"
  | "respond_to_customers"
  | "view_selected_documents"
  | "prepare_payroll"
  | "submit_payroll_for_approval"
  | "prepare_data_room"
  | "invite_advisors"
  /* Capabilities that live outside Orion, listed so the UI can say "no". */
  | "change_legal_ownership"
  | "add_bank_signatory"
  | "execute_major_contracts"
  | "sell_business_assets"
  | "borrow_money"
  | "change_beneficiaries"
  | "issue_equity"
  | "terminate_key_employees"
  | "transfer_licenses"
  | "file_court_documents"
  | "make_estate_distributions";

export const CAPABILITY_LABELS: Record<BypassCapability, string> = {
  view_dashboard: "View the operating dashboard",
  schedule_staff: "Schedule staff",
  contact_vendors: "Contact vendors",
  approve_refunds: "Approve refunds",
  run_procedures: "Run opening and closing procedures",
  respond_to_customers: "Respond to routine customers",
  view_selected_documents: "View selected documents",
  prepare_payroll: "Prepare payroll",
  submit_payroll_for_approval: "Submit payroll for authorized approval",
  prepare_data_room: "Prepare the sale data room",
  invite_advisors: "Invite advisors",
  change_legal_ownership: "Change legal ownership",
  add_bank_signatory: "Add a bank signatory",
  execute_major_contracts: "Execute major contracts",
  sell_business_assets: "Sell business assets",
  borrow_money: "Borrow money",
  change_beneficiaries: "Change beneficiary designations",
  issue_equity: "Issue equity",
  terminate_key_employees: "Terminate key employees",
  transfer_licenses: "Transfer licenses",
  file_court_documents: "File court documents",
  make_estate_distributions: "Make estate distributions",
};

/**
 * The five-way distinction the UI must never blur (§65). "Enabled" and
 * "prepared" are Orion facts; the other three are facts about the world.
 */
export type CapabilityStatus =
  | "enabled_in_orion"
  | "prepared_by_orion"
  | "pending_external_authorization"
  | "executed_externally"
  | "prohibited";

export const CAPABILITY_STATUS_LABELS: Record<CapabilityStatus, string> = {
  enabled_in_orion: "Enabled in Orion",
  prepared_by_orion: "Prepared by Orion",
  pending_external_authorization: "Pending outside authorization",
  executed_externally: "Executed outside Orion",
  prohibited: "Not available through Orion",
};

export interface CapabilityGrant {
  capability: BypassCapability;
  assigneeName: string;
  /** Dollar ceiling, or null when the capability does not spend money. */
  limit: number | null;
  /** What makes this permissible — a policy clause, not a justification. */
  sourceOfAuthority: string;
  /** States in which this grant is live. Outside them it is not. */
  activeIn: BypassState[];
  startsAt: string | null;
  expiresAt: string | null;
  /** Named outside step this depends on, or null when Orion is sufficient. */
  externalDependency: string | null;
}

export interface ResolvedCapability {
  capability: BypassCapability;
  label: string;
  status: CapabilityStatus;
  assigneeName: string | null;
  limit: number | null;
  sourceOfAuthority: string;
  expiresAt: string | null;
  externalDependency: string | null;
  /** Plain sentence about what the person can do (§68, consequence first). */
  consequence: string;
  /** Why the status is what it is. Every resolution explains itself (§64). */
  reason: string;
}

/* ------------------------------------------------------------------ policy */

export interface EvidenceRequirement {
  id: string;
  eventType: BypassEventType;
  label: string;
  /** Any one of these document types satisfies the requirement. */
  acceptedTypes: BypassEvidenceType[];
  /** …provided it came from one of these issuers. */
  acceptedIssuerClasses: IssuerClass[];
  /**
   * `primary` establishes the event. `supporting` corroborates it and can
   * never establish it alone — a social confirmation is not a death record.
   */
  weight: "primary" | "supporting";
  /** Days after issue this evidence goes stale for this requirement. */
  validityDays: number | null;
  /** False when this requirement is desirable but not blocking. */
  required: boolean;
}

export interface QuorumRule {
  id: string;
  label: string;
  eventTypes: BypassEventType[];
  requiredClass: ConfirmerClass;
  count: number;
  /** Confirmations satisfying this rule must disclose no financial interest. */
  mustBeIndependent: boolean;
  minVerification: VerificationLevel;
}

export interface RestorationPolicy {
  /** Evidence types that can establish the owner is back. */
  acceptedTypes: BypassEvidenceType[];
  acceptedIssuerClasses: IssuerClass[];
  /** Hours of overlap before temporary access is withdrawn, for safe handback. */
  handbackWindowHours: number;
  /** Restoration must be approved by a human in this class. */
  reviewerClass: ConfirmerClass;
}

export interface DisputePolicy {
  /** Signals that freeze the case immediately rather than raising review. */
  freezeOnSignals: ConfirmationSignal[];
  /** Who is told the moment a dispute opens. */
  notifyClasses: ConfirmerClass[];
  /** Whether a frozen case keeps already-granted operating access. */
  retainOperatingAccessWhileFrozen: boolean;
}

export type TransitionObjectiveKey =
  | "temporary_operation"
  | "prepare_owner_return"
  | "family_succession"
  | "operator_succession"
  | "co_owner_transfer"
  | "estate_administration"
  | "third_party_sale"
  | "asset_sale"
  | "orderly_closure";

export const OBJECTIVE_LABELS: Record<TransitionObjectiveKey, string> = {
  temporary_operation: "Temporary operation",
  prepare_owner_return: "Prepare for the owner's return",
  family_succession: "Family succession",
  operator_succession: "Employee or operator succession",
  co_owner_transfer: "Co-owner transfer",
  estate_administration: "Trust or estate administration",
  third_party_sale: "Third-party sale",
  asset_sale: "Asset sale",
  orderly_closure: "Orderly closure",
};

export interface TransitionTemplate {
  key: TransitionObjectiveKey;
  label: string;
  /** Default bounded preparation period. Never open-ended. */
  defaultDurationDays: number;
  milestoneLabels: string[];
}

export interface BypassPolicy {
  id: string;
  businessId: string;
  /** First-class input. No rule in this codebase is written as universal. */
  jurisdiction: string;
  entityType: string;
  eventTypes: BypassEventType[];
  requiredEvidence: EvidenceRequirement[];
  quorum: QuorumRule[];
  temporaryCapabilities: CapabilityGrant[];
  /** Capabilities Orion refuses regardless of who asks. */
  prohibitedCapabilities: BypassCapability[];
  /** Delay before an owner-initiated transfer can proceed. */
  coolingOffPeriodHours: number;
  /** Human review window before limited activation. */
  reviewWindowHours: number;
  /** Hard ceiling on any activation. Stale evidence never runs forever. */
  maximumActivationDays: number;
  restorationPolicy: RestorationPolicy;
  disputePolicy: DisputePolicy;
  transitionTemplates: TransitionTemplate[];
  version: number;
  effectiveAt: string;
  expiresAt?: string;
}

/* ------------------------------------------------------ transition & case */

export interface TransitionMilestone {
  id: string;
  label: string;
  /** Who owns it — a person, not "the system". */
  owner: string;
  dueAt: string | null;
  status: "not_started" | "in_progress" | "blocked" | "done";
  /** Named outside dependency, or null when Orion can finish it. */
  externalDependency: string | null;
}

export interface TransitionObjective {
  key: TransitionObjectiveKey;
  label: string;
  startedAt: string;
  reviewAt: string;
  /** Hard end of the preparation period. */
  endsAt: string;
  transitionLeadName: string;
  legalRepresentativeName: string | null;
  milestones: TransitionMilestone[];
  /** What must be true before this can reach `ready_for_execution`. */
  closingConditions: string[];
}

export interface ExternalAuthorization {
  id: string;
  /** The institution, in the owner's words: "Bank of the West", not "banking". */
  counterparty: string;
  what: string;
  status:
    | "not_started"
    | "requested"
    | "in_review"
    | "granted"
    | "refused"
    | "not_transferable";
  /** Realistic lead time so the owner can arrange it in advance, not after. */
  typicalLeadTime: string;
  requestedAt: string | null;
  /** What Orion did, so nobody mistakes preparation for authorization. */
  orionRole: string;
  blocker: string | null;
}

export interface BypassDispute {
  id: string;
  openedAt: string;
  openedByName: string;
  /** Stated without accusing anyone. Disputes are conditions, not verdicts. */
  summary: string;
  category:
    | "confirmers_disagree"
    | "competing_representatives"
    | "owner_revoked"
    | "attestation_withdrawn"
    | "court_order_conflict"
    | "undisclosed_conflict"
    | "document_authenticity"
    | "account_compromise";
  resolvedAt: string | null;
  resolution: string | null;
}

export interface OwnerRestoration {
  id: string;
  claimedAt: string;
  evidenceIds: string[];
  reviewerName: string | null;
  reviewedAt: string | null;
  /** Access granted during Bypass that has not yet been withdrawn. */
  pendingWithdrawals: string[];
  /** Work the operator started that the owner must pick up. */
  unresolvedActions: string[];
  handbackCompletedAt: string | null;
}

export type ActorClass =
  | "owner"
  | "reporter"
  | "reviewer"
  | "legal_representative"
  | "restoration_reviewer"
  | "system";

export const ACTOR_CLASS_LABELS: Record<ActorClass, string> = {
  owner: "Owner",
  reporter: "Reporter",
  reviewer: "Authorized reviewer",
  legal_representative: "Legal representative",
  restoration_reviewer: "Restoration reviewer",
  system: "Orion",
};

export interface BypassAuditEvent {
  id: string;
  caseId: string;
  actorName: string;
  actorClass: ActorClass;
  event: string;
  previousState: BypassState | null;
  newState: BypassState | null;
  reason: string;
  evidenceIds: string[];
  policyVersion: number;
  at: string;
  /** Request metadata, kept coarse in the prototype. */
  requestMetadata: string;
  origin: "manual" | "automated";
}

export interface BypassCase {
  id: string;
  businessId: string;
  policyId: string;
  policyVersion: number;
  state: BypassState;
  eventType: BypassEventType;
  reportedByName: string;
  reportedAt: string;
  evidence: BypassEvidence[];
  confirmations: BypassConfirmation[];
  grants: CapabilityGrant[];
  externalAuthorizations: ExternalAuthorization[];
  objective: TransitionObjective | null;
  disputes: BypassDispute[];
  restoration: OwnerRestoration | null;
  /** Hard expiry of any activation, from policy.maximumActivationDays. */
  activationExpiresAt: string | null;
  /** Owner-initiated paths only: the moment after which cooling off has run. */
  coolingOffEndsAt: string | null;
  /** Set once a reviewer has completed step-up authentication. */
  reviewerStepUpAt: string | null;
  audit: BypassAuditEvent[];
}

/* ------------------------------------------------------- evaluator results */

export type EventConfidence =
  "insufficient" | "limited" | "moderate" | "strong";

export const CONFIDENCE_LABELS: Record<EventConfidence, string> = {
  insufficient: "Not established",
  limited: "Reported only",
  moderate: "Supported",
  strong: "Independently corroborated",
};

export interface EventEvaluation {
  eventType: BypassEventType;
  sufficientlySupported: boolean;
  evidenceUsed: string[];
  missingEvidence: string[];
  conflicts: string[];
  expiresAt?: string;
  confidence: EventConfidence;
  explanation: string[];
}

export interface QuorumRequirementResult {
  ruleId: string;
  label: string;
  requiredClass: ConfirmerClass;
  required: number;
  satisfiedBy: string[];
  satisfied: boolean;
}

export interface ConfirmationSummary {
  confirmationId: string;
  name: string;
  confirmerClass: ConfirmerClass;
  decision: ConfirmationDecision;
  financialInterest: FinancialInterest;
  interestGroup: string;
  verificationLevel: VerificationLevel;
  /** False when the confirmation exists but cannot be counted, with a reason. */
  counted: boolean;
  reason: string;
}

export interface MissingConfirmation {
  ruleId: string;
  requiredClass: ConfirmerClass;
  stillNeeded: number;
  /** Specific next action, never "complete quorum" (§23). */
  nextAction: string;
}

export interface ConfirmationConflict {
  confirmationIds: string[];
  kind:
    | "duplicate_interest"
    | "undisclosed_conflict"
    | "buyer_confirming_own_purchase"
    | "declined_confirmation"
    | "withdrawn_confirmation"
    | "security_signal"
    | "coercion_not_attested";
  detail: string;
  /** Whether this conflict alone freezes the case. */
  freezes: boolean;
}

export interface QuorumEvaluation {
  satisfied: boolean;
  required: QuorumRequirementResult[];
  received: ConfirmationSummary[];
  missing: MissingConfirmation[];
  conflicts: ConfirmationConflict[];
  independenceSatisfied: boolean;
  explanation: string[];
}

export interface RestorationEvaluation {
  supported: boolean;
  missing: string[];
  /** Capabilities that must be withdrawn, in the order they should go. */
  withdrawals: string[];
  unresolvedActions: string[];
  handbackEndsAt: string | null;
  explanation: string[];
}

export type TransitionRequirement =
  | "event_sufficiently_supported"
  | "quorum_satisfied"
  | "no_active_dispute"
  | "capabilities_pre_authorized"
  | "transition_objective_set"
  | "restoration_evidence_verified"
  | "cooling_off_elapsed"
  | "external_authorizations_complete"
  | "step_up_authentication"
  | "not_expired";

export const REQUIREMENT_LABELS: Record<TransitionRequirement, string> = {
  event_sufficiently_supported: "The event is supported by verified evidence",
  quorum_satisfied: "The required confirmations are in",
  no_active_dispute: "No dispute is open",
  capabilities_pre_authorized:
    "Every capability was pre-authorized by the owner",
  transition_objective_set: "A transition objective and end date are set",
  restoration_evidence_verified: "Restoration evidence has been verified",
  cooling_off_elapsed: "The cooling-off period has passed",
  external_authorizations_complete: "Outside institutions have authorized",
  step_up_authentication: "The reviewer re-authenticated with a security key",
  not_expired: "The activation window has not expired",
};

export interface TransitionRule {
  from: readonly BypassState[];
  to: BypassState;
  label: string;
  actors: readonly ActorClass[];
  requires: readonly TransitionRequirement[];
  sideEffects: readonly string[];
  notifies: readonly ConfirmerClass[];
  /** Whether this transition can be walked back without a new case. */
  reversible: boolean;
}

export interface TransitionDecision {
  allowed: boolean;
  /** The matched rule, or null when no rule covers this pair. */
  rule: TransitionRule | null;
  /** Requirements that were not met. Empty when allowed. */
  unmet: TransitionRequirement[];
  explanation: string[];
}
