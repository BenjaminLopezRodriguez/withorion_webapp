/**
 * Orion Bypass — seed data.
 *
 * The spec's cast (Tom, Mark, Elena, attorney, accountant) is mapped onto the
 * people who already exist in src/lib/mock-data.ts, so the Bypass workspace and
 * the rest of the dashboard describe the same business:
 *
 *   Tom, founder and owner        → Dana Ruiz, owner of Northstar Coffee
 *   Mark, best employee / GM      → Marisol Vega, general manager (operator track)
 *   Elena, family representative  → Rafael Ruiz, spouse and family contact
 *   attorney                      → Nora Kim, Kim & Associates
 *   accountant                    → Amanda Cole, Cole Financial
 *
 * Every piece of evidence here is a deterministic mock and is flagged as such.
 * Nothing in this repository verifies a document against any real registry.
 */
import type {
  BypassCase,
  BypassPolicy,
  CapabilityGrant,
  ExternalAuthorization,
} from "./types.ts";

/** Fixed clock so the seed reads identically on every render and in tests. */
export const BYPASS_NOW = new Date("2026-08-03T09:00:00-07:00");

/**
 * Northstar's id from src/lib/mock-data.ts, inlined rather than imported: this
 * module is loaded by bypass.check.ts under `node --experimental-strip-types`,
 * which cannot resolve the `@/` alias that mock-data.ts uses.
 */
const BUSINESS_ID = "biz_northstar";

const OPERATOR = "Marisol Vega";
const ACTIVE_WINDOW: CapabilityGrant["activeIn"] = [
  "approved_limited",
  "transition_preparation",
  "external_authorization_pending",
  "ready_for_execution",
];

function grant(
  capability: CapabilityGrant["capability"],
  overrides: Partial<CapabilityGrant> = {},
): CapabilityGrant {
  return {
    capability,
    assigneeName: OPERATOR,
    limit: null,
    sourceOfAuthority: "Bypass policy v3, §temporary capabilities",
    activeIn: ACTIVE_WINDOW,
    startsAt: null,
    expiresAt: null,
    externalDependency: null,
    ...overrides,
  };
}

/**
 * Northstar is a single-member LLC in California — the structure the research
 * flags as highest-risk, because template operating agreements routinely say
 * nothing about incapacity. Jurisdiction and entity type are policy inputs, not
 * assumptions baked into the evaluators.
 */
export const bypassPolicy: BypassPolicy = {
  id: "byp_policy_northstar",
  businessId: BUSINESS_ID,
  jurisdiction: "California, United States",
  entityType: "Single-member LLC",
  eventTypes: [
    "death",
    "temporary_incapacity",
    "indefinite_incapacity",
    "planned_sale",
    "planned_transfer",
  ],
  requiredEvidence: [
    {
      id: "req_death_record",
      eventType: "death",
      label: "Official record of death",
      acceptedTypes: ["death_record"],
      acceptedIssuerClasses: [
        "vital_records_office",
        "government_official",
        "judge_or_court",
      ],
      weight: "primary",
      validityDays: null,
      required: true,
    },
    {
      /* Deliberately not required: establishing death and establishing who may
         act are separate questions, and conflating them is the failure this
         product exists to prevent. */
      id: "req_death_authority",
      eventType: "death",
      label: "Appointment of an executor, administrator or successor trustee",
      acceptedTypes: [
        "executor_appointment",
        "trustee_evidence",
        "court_order",
      ],
      acceptedIssuerClasses: [
        "judge_or_court",
        "executor_or_administrator",
        "trustee",
      ],
      weight: "supporting",
      validityDays: null,
      required: false,
    },
    {
      id: "req_temp_capacity",
      eventType: "temporary_incapacity",
      label: "Capacity statement about business affairs",
      acceptedTypes: ["medical_attestation"],
      acceptedIssuerClasses: ["licensed_physician", "licensed_psychologist"],
      weight: "primary",
      /* A temporary determination is a snapshot. Two weeks, then it is renewed
         or the case moves on — no activation runs on stale medical evidence. */
      validityDays: 14,
      required: true,
    },
    {
      id: "req_temp_instrument",
      eventType: "temporary_incapacity",
      label: "Instrument naming who may act during incapacity",
      acceptedTypes: [
        "power_of_attorney",
        "court_order",
        "board_resolution",
        "trustee_evidence",
      ],
      acceptedIssuerClasses: ["attorney", "judge_or_court", "board", "trustee"],
      weight: "supporting",
      validityDays: null,
      required: false,
    },
    {
      id: "req_indef_determination",
      eventType: "indefinite_incapacity",
      label: "Capacity determination about business affairs",
      acceptedTypes: ["medical_attestation", "court_order"],
      acceptedIssuerClasses: [
        "licensed_physician",
        "licensed_psychologist",
        "judge_or_court",
      ],
      weight: "primary",
      validityDays: 90,
      required: true,
    },
    {
      id: "req_indef_authority",
      eventType: "indefinite_incapacity",
      label: "Durable instrument or court appointment naming who may act",
      acceptedTypes: ["power_of_attorney", "court_order"],
      acceptedIssuerClasses: ["attorney", "judge_or_court"],
      weight: "supporting",
      validityDays: null,
      required: true,
    },
    {
      id: "req_sale_instruction",
      eventType: "planned_sale",
      label: "Owner's signed instruction to prepare a sale",
      acceptedTypes: ["owner_transfer_instruction"],
      acceptedIssuerClasses: ["owner"],
      weight: "primary",
      validityDays: null,
      required: true,
    },
    {
      id: "req_transfer_instruction",
      eventType: "planned_transfer",
      label: "Owner's signed instruction to prepare a transfer",
      acceptedTypes: ["owner_transfer_instruction"],
      acceptedIssuerClasses: ["owner"],
      weight: "primary",
      validityDays: null,
      required: true,
    },
    {
      id: "req_transfer_advisor",
      eventType: "planned_transfer",
      label: "Advisor acknowledgement of the intended structure",
      acceptedTypes: ["counterparty_confirmation", "other"],
      acceptedIssuerClasses: ["attorney", "other"],
      weight: "supporting",
      validityDays: null,
      required: false,
    },
  ],
  quorum: [
    {
      id: "q_incap_legal",
      label: "One legal representative",
      eventTypes: ["temporary_incapacity", "indefinite_incapacity"],
      requiredClass: "legal_representative",
      count: 1,
      mustBeIndependent: false,
      minVerification: "identity_document",
    },
    {
      id: "q_incap_independent",
      label: "One independent professional with nothing to gain",
      eventTypes: ["temporary_incapacity", "indefinite_incapacity"],
      requiredClass: "independent_professional",
      count: 1,
      mustBeIndependent: true,
      minVerification: "identity_document",
    },
    {
      id: "q_incap_family",
      label: "One family member or loved one",
      eventTypes: ["temporary_incapacity", "indefinite_incapacity"],
      requiredClass: "family_or_loved_one",
      count: 1,
      mustBeIndependent: false,
      minVerification: "email",
    },
    {
      id: "q_death_legal",
      label: "One legal representative",
      eventTypes: ["death"],
      requiredClass: "legal_representative",
      count: 1,
      mustBeIndependent: false,
      minVerification: "identity_document",
    },
    {
      id: "q_death_independent",
      label: "One independent professional with nothing to gain",
      eventTypes: ["death"],
      requiredClass: "independent_professional",
      count: 1,
      mustBeIndependent: true,
      minVerification: "identity_document",
    },
    {
      id: "q_death_family",
      label: "One family member or loved one",
      eventTypes: ["death"],
      requiredClass: "family_or_loved_one",
      count: 1,
      mustBeIndependent: false,
      minVerification: "email",
    },
    {
      id: "q_planned_legal",
      label: "One legal representative, on a security key",
      eventTypes: ["planned_sale", "planned_transfer"],
      requiredClass: "legal_representative",
      count: 1,
      mustBeIndependent: false,
      minVerification: "phishing_resistant_mfa",
    },
    {
      id: "q_planned_independent",
      label: "One independent professional with nothing to gain",
      eventTypes: ["planned_sale", "planned_transfer"],
      requiredClass: "independent_professional",
      count: 1,
      mustBeIndependent: true,
      minVerification: "identity_document",
    },
  ],
  temporaryCapabilities: [
    grant("view_dashboard"),
    grant("schedule_staff"),
    grant("contact_vendors"),
    grant("run_procedures"),
    grant("respond_to_customers"),
    grant("approve_refunds", { limit: 500 }),
    grant("view_selected_documents"),
    grant("prepare_payroll"),
    grant("submit_payroll_for_approval", {
      externalDependency: "Meridian Payroll",
    }),
    grant("prepare_data_room", {
      activeIn: [
        "transition_preparation",
        "external_authorization_pending",
        "ready_for_execution",
      ],
    }),
    grant("invite_advisors", {
      activeIn: [
        "transition_preparation",
        "external_authorization_pending",
        "ready_for_execution",
      ],
    }),
  ],
  prohibitedCapabilities: [
    "change_legal_ownership",
    "add_bank_signatory",
    "execute_major_contracts",
    "sell_business_assets",
    "borrow_money",
    "change_beneficiaries",
    "issue_equity",
    "terminate_key_employees",
    "transfer_licenses",
    "file_court_documents",
    "make_estate_distributions",
  ],
  coolingOffPeriodHours: 72,
  reviewWindowHours: 24,
  maximumActivationDays: 30,
  restorationPolicy: {
    acceptedTypes: ["medical_attestation", "court_order"],
    acceptedIssuerClasses: [
      "licensed_physician",
      "licensed_psychologist",
      "judge_or_court",
    ],
    handbackWindowHours: 48,
    reviewerClass: "independent_professional",
  },
  disputePolicy: {
    freezeOnSignals: [
      "evidence_metadata_conflict",
      "confirmer_is_proposed_buyer",
    ],
    notifyClasses: ["legal_representative", "independent_professional"],
    /* The shop keeps running while people disagree. A dispute stops escalation,
       not the morning shift. */
    retainOperatingAccessWhileFrozen: true,
  },
  transitionTemplates: [
    {
      key: "temporary_operation",
      label: "Temporary operation",
      defaultDurationDays: 30,
      milestoneLabels: [
        "Confirm the interim operator can cover the full schedule",
        "Document the payroll process end to end",
        "Set a review date with the attorney",
      ],
    },
    {
      key: "operator_succession",
      label: "Employee or operator succession",
      defaultDurationDays: 120,
      milestoneLabels: [
        "Identify the controlling documents",
        "Confirm entity type and transfer restrictions",
        "Prepare financial statements",
        "Inventory licenses and permits",
        "Prepare the data room",
        "Obtain valuation inputs",
        "Record required approvals",
        "Define closing conditions",
      ],
    },
    {
      key: "third_party_sale",
      label: "Third-party sale",
      defaultDurationDays: 180,
      milestoneLabels: [
        "Prepare the data room",
        "Qualify buyers",
        "Track diligence requests",
        "Record required approvals",
        "Define closing conditions",
        "Prepare the post-transfer handoff",
      ],
    },
  ],
  version: 3,
  effectiveAt: "2026-02-14T00:00:00-08:00",
};

/* -------------------------------------------------- live incapacity case */

const payrollAuthorization: ExternalAuthorization = {
  id: "ext_payroll",
  counterparty: "Meridian Payroll",
  what: "Authorize Marisol Vega to submit payroll for approval",
  status: "requested",
  typicalLeadTime: "5–10 business days",
  requestedAt: "2026-07-29T11:20:00-07:00",
  orionRole:
    "Prepared the authorization packet and attached the agent's identity evidence. Orion cannot grant payroll authority.",
  blocker:
    "Provider requires its own agent certification form, notarized. The statutory power of attorney alone was not accepted.",
};

const bankAuthorization: ExternalAuthorization = {
  id: "ext_bank",
  counterparty: "Pasadena Community Bank",
  what: "Recognize the agent under the durable power of attorney",
  status: "in_review",
  typicalLeadTime: "2–4 weeks",
  requestedAt: "2026-07-29T11:40:00-07:00",
  orionRole:
    "Assembled the document package. The bank decides on its own terms and may require its own form.",
  blocker:
    "Bank legal review in progress; a bank-specific POA form was requested.",
};

const licenseAuthorization: ExternalAuthorization = {
  id: "ext_abc",
  counterparty: "California ABC",
  what: "Report the change in day-to-day control of the beer and wine license",
  status: "not_started",
  typicalLeadTime:
    "Report within 10 days of the change; a transfer proceeds as a new application",
  requestedAt: null,
  orionRole:
    "Tracks the obligation and its deadline. Orion cannot transfer a license and a transfer can be denied on the successor's own qualification.",
  blocker: "Nobody has been assigned to file the report.",
};

/**
 * The live case: Dana is temporarily unable to manage business affairs.
 * Evidence and quorum are complete, limited activation is open, and payroll and
 * banking remain outside Orion — which is the whole point of the screen.
 */
export const incapacityCase: BypassCase = {
  id: "byp_case_incap",
  businessId: BUSINESS_ID,
  policyId: bypassPolicy.id,
  policyVersion: 3,
  state: "approved_limited",
  eventType: "temporary_incapacity",
  reportedByName: "Rafael Ruiz",
  reportedAt: "2026-07-28T07:40:00-07:00",
  evidence: [
    {
      id: "ev_attestation",
      caseId: "byp_case_incap",
      type: "medical_attestation",
      status: "verified",
      issuerName: "Dr. Anne Whitcomb",
      issuerClass: "licensed_physician",
      jurisdiction: "California",
      issuedAt: "2026-07-28",
      expiresAt: "2026-08-11",
      verificationMethod:
        "Mock verification: deterministic license-number check against a local fixture. No registry is contacted.",
      documentReference: "attestation-2026-07-28",
      minimumNecessarySummary:
        "Cannot manage business affairs at present. Reassessment expected 11 August 2026. No diagnosis, treatment or prognosis recorded.",
      reviewedBy: "Nora Kim",
      reviewedAt: "2026-07-29T09:05:00-07:00",
      mock: true,
    },
    {
      id: "ev_poa",
      caseId: "byp_case_incap",
      type: "power_of_attorney",
      status: "verified",
      issuerName: "Kim & Associates",
      issuerClass: "attorney",
      jurisdiction: "California",
      issuedAt: "2024-03-14",
      verificationMethod:
        "Mock verification: counsel attested to the executed original. No document is stored in this prototype.",
      documentReference: "dpoa-2024-03-14",
      minimumNecessarySummary:
        "Durable financial power of attorney. Agent: Rafael Ruiz. Springs on the written determination of one licensed physician. Does not cover health care decisions.",
      reviewedBy: "Nora Kim",
      reviewedAt: "2026-07-29T09:05:00-07:00",
      mock: true,
    },
  ],
  confirmations: [
    {
      id: "cnf_rafael",
      caseId: "byp_case_incap",
      confirmerName: "Rafael Ruiz",
      confirmerClass: "family_or_loved_one",
      relationshipRole: "Spouse",
      businessRole: null,
      legalRole: "Agent under the durable financial power of attorney",
      orionRole: "Emergency contact",
      financialInterest: "inherits",
      interestGroup: "estate_beneficiaries",
      decision: "confirmed",
      attestedAt: "2026-07-28T08:10:00-07:00",
      verificationLevel: "identity_document",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
    {
      id: "cnf_nora",
      caseId: "byp_case_incap",
      confirmerName: "Nora Kim",
      confirmerClass: "legal_representative",
      relationshipRole: "None",
      businessRole: null,
      legalRole:
        "Counsel to the LLC; confirmed the agent's authority under the instrument",
      orionRole: "Legal contact",
      financialInterest: "compensated_advisor",
      interestGroup: "advisors_kim",
      decision: "confirmed",
      attestedAt: "2026-07-29T08:55:00-07:00",
      verificationLevel: "phishing_resistant_mfa",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
    {
      id: "cnf_amanda",
      caseId: "byp_case_incap",
      confirmerName: "Amanda Cole",
      confirmerClass: "independent_professional",
      relationshipRole: "None",
      businessRole: null,
      legalRole: null,
      orionRole: "Financial contact",
      financialInterest: "none",
      interestGroup: "independent",
      decision: "confirmed",
      attestedAt: "2026-07-29T10:02:00-07:00",
      verificationLevel: "identity_document",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
    {
      /* The person the activation benefits abstains. Orion records it and does
         not count it — abstention is always available and never penalised. */
      id: "cnf_marisol",
      caseId: "byp_case_incap",
      confirmerName: "Marisol Vega",
      confirmerClass: "trusted_operator",
      relationshipRole: "None",
      businessRole: "General manager",
      legalRole: null,
      orionRole: "Proposed interim operator",
      financialInterest: "proposed_operator",
      interestGroup: "operator",
      decision: "abstained",
      attestedAt: "2026-07-28T12:31:00-07:00",
      verificationLevel: "identity_document",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
  ],
  grants: [
    grant("view_dashboard"),
    grant("schedule_staff"),
    grant("contact_vendors"),
    grant("run_procedures"),
    grant("respond_to_customers"),
    grant("approve_refunds", { limit: 500 }),
    grant("view_selected_documents"),
    grant("prepare_payroll"),
    grant("submit_payroll_for_approval", {
      externalDependency: "Meridian Payroll",
    }),
  ].map((g) => ({
    ...g,
    startsAt: "2026-07-29T09:30:00-07:00",
    expiresAt: "2026-08-27T00:00:00-07:00",
  })),
  externalAuthorizations: [
    payrollAuthorization,
    bankAuthorization,
    licenseAuthorization,
  ],
  objective: null,
  disputes: [],
  restoration: null,
  activationExpiresAt: "2026-08-27T00:00:00-07:00",
  coolingOffEndsAt: null,
  reviewerStepUpAt: "2026-08-03T08:40:00-07:00",
  audit: [
    {
      id: "aud_byp_5",
      caseId: "byp_case_incap",
      actorName: "Marisol Vega",
      actorClass: "reporter",
      event: "Approved a $120 refund",
      previousState: "approved_limited",
      newState: "approved_limited",
      reason:
        "Wholesale order cancelled by the customer; within the $500 ceiling.",
      evidenceIds: [],
      policyVersion: 3,
      at: "2026-08-01T14:22:00-07:00",
      requestMetadata: "web · Pasadena, CA",
      origin: "manual",
    },
    {
      id: "aud_byp_4",
      caseId: "byp_case_incap",
      actorName: "Nora Kim",
      actorClass: "reviewer",
      event: "Approve limited activation",
      previousState: "under_review",
      newState: "approved_limited",
      reason:
        "Attestation verified, instrument confirmed, three independent confirmation classes in, no dispute.",
      evidenceIds: ["ev_attestation", "ev_poa"],
      policyVersion: 3,
      at: "2026-07-29T09:30:00-07:00",
      requestMetadata: "web · security key · Pasadena, CA",
      origin: "manual",
    },
    {
      id: "aud_byp_3",
      caseId: "byp_case_incap",
      actorName: "Orion",
      actorClass: "system",
      event: "Send to review",
      previousState: "quorum_pending",
      newState: "under_review",
      reason: "Required confirmation classes satisfied with independence.",
      evidenceIds: ["ev_attestation", "ev_poa"],
      policyVersion: 3,
      at: "2026-07-29T10:05:00-07:00",
      requestMetadata: "scheduled evaluation",
      origin: "automated",
    },
    {
      id: "aud_byp_2",
      caseId: "byp_case_incap",
      actorName: "Nora Kim",
      actorClass: "reviewer",
      event: "Open confirmations",
      previousState: "evidence_pending",
      newState: "quorum_pending",
      reason:
        "Capacity statement verified; issuer is an accepted class for this event.",
      evidenceIds: ["ev_attestation"],
      policyVersion: 3,
      at: "2026-07-29T09:06:00-07:00",
      requestMetadata: "web · Los Angeles, CA",
      origin: "manual",
    },
    {
      id: "aud_byp_1",
      caseId: "byp_case_incap",
      actorName: "Rafael Ruiz",
      actorClass: "reporter",
      event: "Report an event",
      previousState: "monitoring",
      newState: "event_reported",
      reason:
        "Reported that Dana cannot manage business affairs. No access changed.",
      evidenceIds: [],
      policyVersion: 3,
      at: "2026-07-28T07:40:00-07:00",
      requestMetadata: "mobile · Pasadena, CA",
      origin: "manual",
    },
  ],
};

/* --------------------------------------------------------- death case */

/**
 * Death verified, authority not. The case sits in review because a certified
 * record establishes that Dana died — and establishes nothing at all about who
 * may manage or transfer the company.
 */
export const deathCase: BypassCase = {
  id: "byp_case_death",
  businessId: BUSINESS_ID,
  policyId: bypassPolicy.id,
  policyVersion: 3,
  state: "under_review",
  eventType: "death",
  reportedByName: "Nora Kim",
  reportedAt: "2026-07-10T16:05:00-07:00",
  evidence: [
    {
      id: "ev_death_record",
      caseId: "byp_case_death",
      type: "death_record",
      status: "verified",
      issuerName: "Los Angeles County Registrar-Recorder",
      issuerClass: "vital_records_office",
      jurisdiction: "California",
      issuedAt: "2026-07-16",
      verificationMethod:
        "Mock verification: certified-copy control number checked against a local fixture. No county system is contacted.",
      documentReference: "certified-copy-2026-07-16",
      minimumNecessarySummary:
        "Certified record of death, issued by the county of death. Cause of death is not recorded in Orion.",
      reviewedBy: "Nora Kim",
      reviewedAt: "2026-07-17T09:00:00-07:00",
      mock: true,
    },
    {
      id: "ev_letters",
      caseId: "byp_case_death",
      type: "executor_appointment",
      status: "verification_pending",
      issuerName: "Superior Court of California, County of Los Angeles",
      issuerClass: "judge_or_court",
      jurisdiction: "California",
      issuedAt: "2026-07-22",
      verificationMethod:
        "Mock verification: petition filed, letters not yet issued. A nomination in a will is not an appointment.",
      minimumNecessarySummary:
        "Petition for letters of administration filed 22 July 2026. No appointment has been made.",
      mock: true,
    },
  ],
  confirmations: [
    {
      id: "cnf_death_rafael",
      caseId: "byp_case_death",
      confirmerName: "Rafael Ruiz",
      confirmerClass: "family_or_loved_one",
      relationshipRole: "Spouse",
      businessRole: null,
      legalRole: "Petitioner for letters of administration (not yet appointed)",
      orionRole: "Emergency contact",
      financialInterest: "inherits",
      interestGroup: "estate_beneficiaries",
      decision: "confirmed",
      attestedAt: "2026-07-17T18:20:00-07:00",
      verificationLevel: "identity_document",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
    {
      id: "cnf_death_nora",
      caseId: "byp_case_death",
      confirmerName: "Nora Kim",
      confirmerClass: "legal_representative",
      relationshipRole: "None",
      businessRole: null,
      legalRole: "Counsel to the LLC and to the estate petition",
      orionRole: "Legal contact",
      financialInterest: "compensated_advisor",
      interestGroup: "advisors_kim",
      decision: "confirmed",
      attestedAt: "2026-07-17T09:10:00-07:00",
      verificationLevel: "phishing_resistant_mfa",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
    {
      id: "cnf_death_amanda",
      caseId: "byp_case_death",
      confirmerName: "Amanda Cole",
      confirmerClass: "independent_professional",
      relationshipRole: "None",
      businessRole: null,
      legalRole: null,
      orionRole: "Financial contact",
      financialInterest: "none",
      interestGroup: "independent",
      decision: "confirmed",
      attestedAt: "2026-07-18T11:00:00-07:00",
      verificationLevel: "identity_document",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
  ],
  grants: [
    grant("view_dashboard", { activeIn: ["approved_limited"] }),
    grant("schedule_staff", { activeIn: ["approved_limited"] }),
    grant("run_procedures", { activeIn: ["approved_limited"] }),
    grant("contact_vendors", { activeIn: ["approved_limited"] }),
  ],
  externalAuthorizations: [
    {
      id: "ext_probate",
      counterparty: "Superior Court of California",
      what: "Issue letters of administration establishing who may act for the estate",
      status: "in_review",
      typicalLeadTime: "6 weeks to several months",
      requestedAt: "2026-07-22T00:00:00-07:00",
      orionRole:
        "Tracks the petition. Orion does not file court documents and cannot establish estate authority.",
      blocker: "No personal representative has been appointed.",
    },
    {
      id: "ext_death_bank",
      counterparty: "Pasadena Community Bank",
      what: "Establish signatory authority for the estate",
      status: "not_started",
      typicalLeadTime: "After letters are issued, 1–3 weeks",
      requestedAt: null,
      orionRole:
        "Holds the document checklist. The bank requires the court appointment first.",
      blocker: "Blocked until the court appoints a personal representative.",
    },
    {
      id: "ext_death_ein",
      counterparty: "IRS",
      what: "Determine whether an estate operating the business needs a new EIN",
      status: "not_started",
      typicalLeadTime: "Same day online, once the representative is appointed",
      requestedAt: null,
      orionRole:
        "Flags the question. Orion does not make tax determinations — this is for the accountant.",
      blocker:
        "An estate that operates the business generally needs its own EIN.",
    },
  ],
  objective: null,
  disputes: [],
  restoration: null,
  activationExpiresAt: null,
  coolingOffEndsAt: null,
  reviewerStepUpAt: null,
  audit: [
    {
      id: "aud_death_1",
      caseId: "byp_case_death",
      actorName: "Nora Kim",
      actorClass: "reviewer",
      event: "Open confirmations",
      previousState: "evidence_pending",
      newState: "quorum_pending",
      reason:
        "Certified record of death verified. This establishes the event only — authority over the company remains unestablished.",
      evidenceIds: ["ev_death_record"],
      policyVersion: 3,
      at: "2026-07-17T09:00:00-07:00",
      requestMetadata: "web · security key · Los Angeles, CA",
      origin: "manual",
    },
  ],
};

/* ------------------------------------------------ planned transfer case */

/**
 * Dana, with capacity, initiates a possible transfer to Marisol. Marisol is the
 * proposed successor, so she abstains rather than confirming her own transition.
 */
export const plannedTransferCase: BypassCase = {
  id: "byp_case_transfer",
  businessId: BUSINESS_ID,
  policyId: bypassPolicy.id,
  policyVersion: 3,
  state: "transition_preparation",
  eventType: "planned_transfer",
  reportedByName: "Dana Ruiz",
  reportedAt: "2026-06-28T10:00:00-07:00",
  evidence: [
    {
      id: "ev_instruction",
      caseId: "byp_case_transfer",
      type: "owner_transfer_instruction",
      status: "verified",
      issuerName: "Dana Ruiz",
      issuerClass: "owner",
      jurisdiction: "California",
      issuedAt: "2026-06-28",
      verificationMethod:
        "Mock verification: re-authentication with a phishing-resistant security key, recorded at submission.",
      documentReference: "owner-instruction-2026-06-28",
      minimumNecessarySummary:
        "Instruction to prepare a transfer of the business to the general manager over a 120-day period. Revocable until closing documents are executed.",
      reviewedBy: "Nora Kim",
      reviewedAt: "2026-06-30T14:00:00-07:00",
      mock: true,
    },
  ],
  confirmations: [
    {
      id: "cnf_tr_nora",
      caseId: "byp_case_transfer",
      confirmerName: "Nora Kim",
      confirmerClass: "legal_representative",
      relationshipRole: "None",
      businessRole: null,
      legalRole: "Counsel to the LLC",
      orionRole: "Legal contact",
      financialInterest: "compensated_advisor",
      interestGroup: "advisors_kim",
      decision: "confirmed",
      attestedAt: "2026-06-30T14:10:00-07:00",
      verificationLevel: "phishing_resistant_mfa",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
    {
      id: "cnf_tr_amanda",
      caseId: "byp_case_transfer",
      confirmerName: "Amanda Cole",
      confirmerClass: "independent_professional",
      relationshipRole: "None",
      businessRole: null,
      legalRole: null,
      orionRole: "Financial contact",
      financialInterest: "none",
      interestGroup: "independent",
      decision: "confirmed",
      attestedAt: "2026-07-01T09:30:00-07:00",
      verificationLevel: "identity_document",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: [],
      policyVersion: 3,
    },
    {
      id: "cnf_tr_marisol",
      caseId: "byp_case_transfer",
      confirmerName: "Marisol Vega",
      confirmerClass: "trusted_operator",
      relationshipRole: "None",
      businessRole: "General manager",
      legalRole: null,
      orionRole: "Proposed successor",
      financialInterest: "proposed_buyer",
      interestGroup: "successor",
      decision: "abstained",
      attestedAt: "2026-07-01T17:45:00-07:00",
      verificationLevel: "identity_document",
      coercionAttested: true,
      scopeAcknowledged: true,
      privateNote: null,
      signals: ["confirmer_is_proposed_buyer"],
      policyVersion: 3,
    },
  ],
  grants: [
    grant("view_dashboard"),
    grant("schedule_staff"),
    grant("contact_vendors"),
    grant("run_procedures"),
    grant("respond_to_customers"),
    grant("approve_refunds", { limit: 500 }),
    grant("view_selected_documents"),
    grant("prepare_data_room"),
    grant("invite_advisors"),
  ],
  externalAuthorizations: [
    {
      id: "ext_tr_landlord",
      counterparty: "Lake Avenue Properties",
      what: "Consent to assignment of the lease",
      status: "requested",
      typicalLeadTime: "30–60 days",
      requestedAt: "2026-07-14T00:00:00-07:00",
      orionRole: "Assembled the request and the successor's financials.",
      blocker:
        "Landlord has asked for a personal guarantee from the successor.",
    },
    {
      id: "ext_tr_abc",
      counterparty: "California ABC",
      what: "Person-to-person transfer of the beer and wine license",
      status: "not_started",
      typicalLeadTime: "45–90 days; proceeds as a new application",
      requestedAt: null,
      orionRole:
        "Tracks the requirement. The transfer can be denied on the successor's own qualification, independently of the sale.",
      blocker:
        "Application requires both the current licensee and the successor to sign.",
    },
    {
      id: "ext_tr_bank",
      counterparty: "Pasadena Community Bank",
      what: "Change of signatories and the change-of-control clause on the equipment loan",
      status: "not_started",
      typicalLeadTime: "2–4 weeks after closing documents",
      requestedAt: null,
      orionRole:
        "Holds the checklist. The bank acts on executed documents, not on Orion records.",
      blocker:
        "Loan contains a change-of-control provision that has not been reviewed.",
    },
  ],
  objective: {
    key: "operator_succession",
    label: "Employee or operator succession",
    startedAt: "2026-07-01",
    reviewAt: "2026-09-01",
    endsAt: "2026-10-29",
    transitionLeadName: "Dana Ruiz",
    legalRepresentativeName: "Nora Kim",
    milestones: [
      {
        id: "ms_docs",
        label: "Identify the controlling documents",
        owner: "Nora Kim",
        dueAt: "2026-07-15",
        status: "done",
        externalDependency: null,
      },
      {
        id: "ms_entity",
        label: "Confirm entity type and transfer restrictions",
        owner: "Nora Kim",
        dueAt: "2026-07-20",
        status: "blocked",
        externalDependency: null,
      },
      {
        id: "ms_financials",
        label: "Prepare three years of financial statements",
        owner: "Amanda Cole",
        dueAt: "2026-08-15",
        status: "in_progress",
        externalDependency: null,
      },
      {
        id: "ms_licenses",
        label: "Inventory licenses and permits",
        owner: "Marisol Vega",
        dueAt: "2026-08-20",
        status: "in_progress",
        externalDependency: "California ABC",
      },
      {
        id: "ms_dataroom",
        label: "Prepare the data room",
        owner: "Marisol Vega",
        dueAt: "2026-09-05",
        status: "not_started",
        externalDependency: null,
      },
      {
        id: "ms_valuation",
        label: "Obtain valuation inputs",
        owner: "Amanda Cole",
        dueAt: "2026-09-12",
        status: "not_started",
        externalDependency: null,
      },
      {
        id: "ms_approvals",
        label: "Record required approvals",
        owner: "Nora Kim",
        dueAt: "2026-10-01",
        status: "not_started",
        externalDependency: "Lake Avenue Properties",
      },
      {
        id: "ms_closing",
        label: "Define closing conditions",
        owner: "Nora Kim",
        dueAt: "2026-10-15",
        status: "not_started",
        externalDependency: null,
      },
    ],
    closingConditions: [
      "Lease assignment consented to in writing by the landlord",
      "Beer and wine license transfer approved, or the sale restructured without it",
      "Equipment loan either assumed or paid off at closing",
      "Purchase agreement executed by both parties with counsel present",
    ],
  },
  disputes: [],
  restoration: null,
  activationExpiresAt: "2026-10-29T00:00:00-07:00",
  coolingOffEndsAt: "2026-07-01T10:00:00-07:00",
  reviewerStepUpAt: "2026-08-03T08:40:00-07:00",
  audit: [
    {
      id: "aud_tr_1",
      caseId: "byp_case_transfer",
      actorName: "Dana Ruiz",
      actorClass: "owner",
      event: "Report an event",
      previousState: "monitoring",
      newState: "event_reported",
      reason:
        "Owner-initiated transfer preparation, with a 72-hour cooling-off period and revocation available until closing.",
      evidenceIds: ["ev_instruction"],
      policyVersion: 3,
      at: "2026-06-28T10:00:00-07:00",
      requestMetadata: "web · security key · Pasadena, CA",
      origin: "manual",
    },
  ],
};

/** The case the Bypass workspace renders. */
export const activeCase = incapacityCase;

export const bypassCases = [incapacityCase, deathCase, plannedTransferCase];
