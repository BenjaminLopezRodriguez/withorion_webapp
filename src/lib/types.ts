/**
 * Orion domain types — single source of truth for the mock data layer and UI.
 * Mirrors src/server/db/schema.ts so the mock layer can be swapped for real
 * queries without touching components.
 */

export type Trend = "up" | "down" | "flat";
export type Severity = "critical" | "high" | "medium" | "low";
export type PermissionLevel = "none" | "view" | "limited" | "full";

/** Trust ladder — coverage is earned through smaller working relationships. */
export const TRUST_STAGES = [
  "discovered",
  "connected",
  "worked_together",
  "verified_partner",
  "backup_operator",
] as const;
export type TrustStage = (typeof TRUST_STAGES)[number];

/**
 * Rung labels state the evidence that earns them. "Verified partner" asserted a
 * status Orion cannot substantiate — ruleset §61 forbids claiming verification
 * without naming what was verified.
 */
export const TRUST_STAGE_LABELS: Record<TrustStage, string> = {
  discovered: "Discovered",
  connected: "Connected",
  worked_together: "Worked a shift",
  verified_partner: "References checked",
  backup_operator: "Named backup operator",
};

export type PartnerStatus =
  | "available_this_week"
  | "open_to_introductions"
  | "connected"
  | "currently_assigned";

export const PARTNER_STATUS_LABELS: Record<PartnerStatus, string> = {
  available_this_week: "Available this week",
  open_to_introductions: "Open to introductions",
  connected: "Connected",
  currently_assigned: "Currently assigned",
};

export type ScenarioKey =
  | "short_absence"
  | "medical_leave"
  | "burnout_recovery"
  | "extended_leave"
  | "emergency_incapacity"
  | "permanent_succession";

export type ConditionKey =
  | "manual_activation"
  | "missed_check_ins"
  | "medical_leave_start"
  | "calendar_absence"
  | "inactivity_period"
  | "emergency_contact_activation";

export type ActionKey =
  | "notify_partner"
  | "assign_operator"
  | "grant_permissions"
  | "alert_family"
  | "notify_accountant"
  | "daily_report"
  | "freeze_high_risk"
  | "schedule_reassessment";

export type PermissionKey =
  | "view_finances"
  | "approve_expenses"
  | "manage_payroll"
  | "issue_refunds"
  | "schedule_staff"
  | "contact_vendors"
  | "sign_contracts";

export type ContactRole =
  | "family"
  | "attorney"
  | "accountant"
  | "insurance"
  | "primary_partner"
  | "backup_partner";

export type PlanTier = "essential" | "continuity" | "legacy";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "owner" | "manager" | "operator";
}

export interface Business {
  id: string;
  name: string;
  type: string;
  location: string;
  ownerId: string;
  operatingHours: string;
  employeeCount: number;
  annualRevenueRange: string;
}

/**
 * Progression evidence for an employee being developed into an operator.
 * Internal people are first-class operator candidates (ruleset §66), so this
 * carries the same evidence an external partner profile carries.
 */
export interface OperatorTrack {
  stage: TrustStage;
  /** Shifts run under the owner's supervision. */
  supervisedShifts: number;
  /** Shifts run with the owner off-site — the ones that actually count. */
  ownerAbsenceShifts: number;
  trainingComplete: string[];
  /** Named capability gaps. Never "not ready" without saying what is missing. */
  gaps: string[];
  nextMilestone: string;
}

export interface BusinessMember {
  id: string;
  businessId: string;
  userId: string;
  name: string;
  title: string;
  role: "owner" | "manager" | "staff";
  onShift: boolean;
  /** Null when this person is not being developed toward operating the shop. */
  operatorTrack: OperatorTrack | null;
}

export interface PartnerProfile {
  id: string;
  name: string;
  currentRole: string;
  yearsOperating: number;
  industries: string[];
  availability: string;
  location: string;
  proximityMiles: number;
  /**
   * Competencies demonstrated on recorded assignments. Named `verified` to
   * mirror the DB column; no UI surface uses that word — ruleset §61 forbids
   * asserting verification without stating the evidence behind it.
   */
  verifiedSkills: string[];
  reputationScore: number;
  /** What the reputation number is computed from. Never show it bare (§59). */
  reputationBasis: string;
  businessesAssisted: number;
  status: PartnerStatus;
  bio: string;
  operatingHistory: { org: string; role: string; period: string }[];
  references: { name: string; role: string; quote: string }[];
  businessTypesSupported: string[];
  previousAssignments: {
    business: string;
    duration: string;
    outcome: string;
  }[];
  availabilityDays: { date: string; available: boolean }[];
  mutualConnections: string[];
  compatibilityScore: number;
  /** Why the match score is what it is, and what Orion does not know (§64). */
  compatibilityBasis: string;
  compatibilityUnknowns: string;
}

export interface PartnerConnection {
  partnerId: string;
  stage: TrustStage;
  saved: boolean;
  connectedAt: string | null;
}

export interface PartnerAssignment {
  id: string;
  partnerId: string;
  businessId: string;
  role: "primary" | "secondary";
  startedAt: string;
}

export interface OperationalMetric {
  id: string;
  label: string;
  value: string;
  delta: string | null;
  trend: Trend;
  hint: string;
}

export interface OperationalAlert {
  id: string;
  title: string;
  detail: string;
  severity: Severity;
  category: "staffing" | "vendor" | "financial" | "documentation";
  action: string;
  /** What breaks if this is ignored, in the owner's words — not system terms. */
  consequence: string;
  /** Readiness points recovered by resolving it. Drives "do this next" ranking. */
  lift: number;
  /** Where the action takes you. */
  href: string;
}

export interface ActivityEvent {
  id: string;
  title: string;
  detail: string;
  at: string;
  kind: "checklist" | "inventory" | "shift" | "vendor" | "continuity";
}

export interface ReadinessBreakdown {
  key: string;
  label: string;
  score: number;
  note: string;
  /** Single highest-value next step for this factor. */
  nextStep?: string;
  /** Points the overall score gains if nextStep is completed. */
  lift?: number;
}

export interface UpcomingItem {
  id: string;
  label: string;
  detail: string;
  /** Human-readable window, e.g. "Aug 18 – Aug 22". */
  window: string;
  /** ISO start date — sorts the list soonest-first (§13). */
  at: string;
  kind: "absence" | "busy" | "gap" | "vendor";
}

/**
 * A plan's lifecycle. Saving a configuration is not activating it, and a plan
 * that has never been rehearsed is not a plan that works — ruleset §48 and §67.
 */
export const PLAN_STATES = [
  "not_set_up",
  "draft",
  "ready",
  "tested",
  "active",
] as const;
export type PlanState = (typeof PLAN_STATES)[number];

export const PLAN_STATE_LABELS: Record<PlanState, string> = {
  not_set_up: "Not set up",
  draft: "Draft",
  ready: "Ready, untested",
  tested: "Tested",
  active: "Active now",
};

/** What each state actually means for the business, in the owner's words. */
export const PLAN_STATE_MEANING: Record<PlanState, string> = {
  not_set_up: "Nobody would take over. The shop would depend on you.",
  draft: "Started but incomplete — it would not run as written.",
  ready: "Configured, but never rehearsed. Untested plans fail on details.",
  tested: "Rehearsed end to end. Known to work as written.",
  active: "Running right now. Your operator is covering the business.",
};

export interface ContinuityScenario {
  key: ScenarioKey;
  name: string;
  trigger: string;
  assignedPartnerId: string | null;
  duration: string;
  permissions: Partial<Record<PermissionKey, PermissionLevel>>;
  notifications: string[];
  reviewSchedule: string;
  state: PlanState;
  /** Ceiling the operator can approve without the owner, in dollars. */
  spendLimit: number;
  /** ISO date of the last rehearsal, or null if never tested (§67). */
  lastTestedAt: string | null;
  /** ISO date this configuration must be reviewed again (§62). */
  nextReviewAt: string | null;
  /** Named things that would stop this plan working today. */
  blockers: string[];
}

/** Outcome of one rehearsal. Documented plans are not tested plans (§67). */
export interface DrillResult {
  scenarioKey: ScenarioKey;
  ranAt: string;
  /** Simulated absence length the drill covered. */
  coveredHours: number;
  /** Times the owner had to step back in. Lower is better; 0 is the goal. */
  ownerInterventions: number;
  blockers: string[];
}

/** One staffing block today, and what it depends on. */
export interface CoverageSlot {
  id: string;
  label: string;
  window: string;
  assignee: string;
  role: string;
  /** True when only the owner can cover this if the assignee drops out. */
  ownerDependent: boolean;
  backup: string | null;
}

export interface ContinuityRule {
  id: string;
  condition: ConditionKey;
  threshold: string;
  actions: ActionKey[];
  spendLimit: number;
  enabled: boolean;
}

export interface ContinuityPlan {
  businessId: string;
  readinessScore: number;
  primaryOperatorId: string;
  secondaryOperatorId: string;
  documentationStatus: string;
  automationStatus: string;
  lastReviewedAt: string;
  /** Days the business can run unattended — the consequence behind the score. */
  autonomyDays: number;
}

export interface EmergencyContact {
  id: string;
  role: ContactRole;
  name: string;
  organization: string | null;
  phone: string;
  email: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Subscription {
  businessId: string;
  tier: PlanTier;
  status: "active" | "past_due" | "canceled";
  renewsAt: string;
  seats: number;
}

export interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  at: string;
  context: string;
}
