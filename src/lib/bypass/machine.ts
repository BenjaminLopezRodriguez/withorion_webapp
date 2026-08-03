/**
 * Orion Bypass — state machine.
 *
 * An explicit transition table. Every transition names its source states,
 * permitted actor classes, required conditions, side effects, notifications and
 * reversal behaviour. Anything not in the table is refused: invalid transitions
 * fail closed, and no path skips review.
 */
import {
  ACTIVE_STATES,
  REQUIREMENT_LABELS,
  TERMINAL_STATES,
  type ActorClass,
  type BypassAuditEvent,
  type BypassCase,
  type BypassPolicy,
  type BypassState,
  type TransitionDecision,
  type TransitionRequirement,
  type TransitionRule,
} from "./types.ts";
import {
  evaluateEvent,
  evaluateExpiration,
  evaluateQuorum,
  evaluateRestoration,
  hasActiveDispute,
} from "./evaluate.ts";

const HOUR_MS = 3_600_000;

/**
 * NIST SP 800-63B-4 caps AAL3 reauthentication at 12 hours. Approving an
 * activation is exactly the "unattended logged-in device" case that limit
 * exists for, so Bypass reuses it rather than inventing a number.
 */
export const STEP_UP_FRESHNESS_HOURS = 12;

const ANY_ACTIVE = ACTIVE_STATES;

export const TRANSITIONS: readonly TransitionRule[] = [
  {
    from: ["not_configured"],
    to: "configured",
    label: "Configure a bypass policy",
    actors: ["owner"],
    requires: [],
    sideEffects: ["Policy version recorded and signed."],
    notifies: ["legal_representative"],
    reversible: true,
  },
  {
    from: ["configured", "owner_restored"],
    to: "monitoring",
    label: "Start monitoring",
    actors: ["owner", "system"],
    requires: [],
    sideEffects: ["Orion watches for a qualifying event. No access changes."],
    notifies: [],
    reversible: true,
  },
  {
    from: ["configured", "monitoring"],
    to: "event_reported",
    label: "Report an event",
    actors: ["reporter", "owner", "legal_representative", "system"],
    requires: [],
    /* The most important side effect in the table is the absence of one. */
    sideEffects: [
      "Nothing changes. Reporting alone never opens access.",
      "Every designated party is notified that a report was made.",
    ],
    notifies: [
      "legal_representative",
      "family_or_loved_one",
      "co_owner_or_board",
      "trusted_operator",
      "independent_professional",
    ],
    reversible: true,
  },
  {
    from: ["event_reported"],
    to: "evidence_pending",
    label: "Request evidence",
    actors: ["reporter", "reviewer", "system"],
    requires: [],
    sideEffects: [
      "Evidence requests are issued to the accepted issuer classes.",
      "Emergency-mode capabilities may open, narrowly and briefly.",
    ],
    notifies: ["legal_representative", "independent_professional"],
    reversible: true,
  },
  {
    from: ["evidence_pending"],
    to: "quorum_pending",
    label: "Open confirmations",
    actors: ["reviewer", "system"],
    requires: ["event_sufficiently_supported", "no_active_dispute"],
    sideEffects: ["Confirmation requests are sent to the required classes."],
    notifies: [
      "legal_representative",
      "family_or_loved_one",
      "co_owner_or_board",
      "independent_professional",
    ],
    reversible: true,
  },
  {
    from: ["quorum_pending"],
    to: "under_review",
    label: "Send to review",
    actors: ["system", "reviewer"],
    requires: ["quorum_satisfied"],
    sideEffects: [
      "A human reviewer checks authority, conflicts and document integrity.",
    ],
    notifies: ["legal_representative", "independent_professional"],
    reversible: true,
  },
  {
    from: ["under_review"],
    to: "approved_limited",
    label: "Approve limited activation",
    actors: ["reviewer"],
    requires: [
      "event_sufficiently_supported",
      "quorum_satisfied",
      "no_active_dispute",
      "capabilities_pre_authorized",
      "cooling_off_elapsed",
      "step_up_authentication",
      "not_expired",
    ],
    sideEffects: [
      "Only pre-authorized Orion capabilities open, each with its own limit and expiry.",
      "No ownership, banking, payroll or licensing authority changes.",
      "A hard activation expiry is set from the policy.",
    ],
    notifies: [
      "legal_representative",
      "family_or_loved_one",
      "co_owner_or_board",
      "trusted_operator",
      "independent_professional",
    ],
    reversible: true,
  },
  {
    from: ["approved_limited"],
    to: "transition_preparation",
    label: "Begin transition preparation",
    actors: ["legal_representative", "owner", "reviewer"],
    requires: [
      "transition_objective_set",
      "no_active_dispute",
      "capabilities_pre_authorized",
    ],
    sideEffects: [
      "A bounded preparation period starts with an objective, a lead and an end date.",
      "Document, diligence and approval tracking opens. Ownership is unchanged.",
    ],
    notifies: [
      "legal_representative",
      "independent_professional",
      "co_owner_or_board",
    ],
    reversible: true,
  },
  {
    from: ["transition_preparation", "approved_limited"],
    to: "external_authorization_pending",
    label: "Wait on outside authorization",
    actors: ["system", "reviewer", "legal_representative"],
    requires: [],
    sideEffects: [
      "Orion has prepared what it can. Each outside institution is tracked with its own owner and lead time.",
    ],
    notifies: ["legal_representative"],
    reversible: true,
  },
  {
    from: ["external_authorization_pending", "transition_preparation"],
    to: "ready_for_execution",
    label: "Mark ready for execution",
    actors: ["reviewer", "legal_representative"],
    requires: ["external_authorizations_complete", "no_active_dispute"],
    sideEffects: [
      "The case package is exportable for the authorized humans who will execute it.",
    ],
    notifies: ["legal_representative", "co_owner_or_board"],
    reversible: true,
  },
  {
    from: ["ready_for_execution"],
    to: "executed_externally",
    label: "Record external execution",
    actors: ["legal_representative", "reviewer"],
    requires: ["step_up_authentication"],
    sideEffects: [
      "Signed-document references, closing date, signers and resulting structure are recorded.",
      "Orion records that the transfer happened. It did not perform it.",
    ],
    notifies: ["legal_representative", "co_owner_or_board", "trusted_operator"],
    reversible: false,
  },
  {
    from: ["evidence_pending", "quorum_pending", "under_review", ...ANY_ACTIVE],
    to: "disputed",
    label: "Freeze — dispute opened",
    actors: ["reviewer", "legal_representative", "owner", "system"],
    requires: [],
    sideEffects: [
      "Escalation stops. No further capability opens.",
      "Designated counsel and administrators are alerted.",
    ],
    notifies: [
      "legal_representative",
      "independent_professional",
      "co_owner_or_board",
    ],
    reversible: true,
  },
  {
    from: ["disputed"],
    to: "under_review",
    label: "Resume after dispute resolved",
    actors: ["reviewer"],
    requires: ["no_active_dispute", "step_up_authentication"],
    sideEffects: ["The resolution and its author are recorded on the case."],
    notifies: ["legal_representative", "co_owner_or_board"],
    reversible: true,
  },
  {
    from: [...ANY_ACTIVE],
    to: "owner_restored",
    label: "Restore the owner",
    actors: ["restoration_reviewer", "owner"],
    requires: ["restoration_evidence_verified", "no_active_dispute"],
    sideEffects: [
      "Active operators are notified before anything is withdrawn.",
      "Temporary access stays open for the handback window, then closes.",
      "Unresolved actions are recorded and a handback report is generated.",
    ],
    notifies: [
      "trusted_operator",
      "legal_representative",
      "family_or_loved_one",
    ],
    reversible: false,
  },
  {
    from: [
      "event_reported",
      "evidence_pending",
      "quorum_pending",
      "under_review",
      "disputed",
      ...ANY_ACTIVE,
    ],
    to: "revoked",
    label: "Revoke",
    actors: ["owner"],
    requires: ["step_up_authentication"],
    sideEffects: [
      "All temporary capabilities close immediately.",
      "The owner's revocation outranks every confirmation on the case.",
    ],
    notifies: [
      "legal_representative",
      "family_or_loved_one",
      "co_owner_or_board",
      "trusted_operator",
      "independent_professional",
    ],
    reversible: false,
  },
  {
    from: [...ANY_ACTIVE],
    to: "expired",
    label: "Expire the activation",
    actors: ["system"],
    requires: [],
    sideEffects: [
      "Every temporary capability closes. Renewal requires fresh evidence and a new review.",
    ],
    notifies: [
      "legal_representative",
      "trusted_operator",
      "family_or_loved_one",
    ],
    reversible: false,
  },
  {
    from: ["evidence_pending", "quorum_pending", "under_review", "disputed"],
    to: "rejected",
    label: "Reject the reported event",
    actors: ["reviewer"],
    requires: ["step_up_authentication"],
    sideEffects: ["No access was opened. The reasons are recorded in full."],
    notifies: [
      "legal_representative",
      "family_or_loved_one",
      "co_owner_or_board",
    ],
    reversible: true,
  },
  {
    from: [
      "executed_externally",
      "owner_restored",
      "revoked",
      "expired",
      "rejected",
    ],
    to: "archived",
    label: "Archive the case",
    actors: ["reviewer", "system"],
    requires: [],
    sideEffects: ["The case record is sealed and remains exportable."],
    notifies: [],
    reversible: false,
  },
] as const;

/** The rule covering a (from → to) pair, or null when none exists. */
export function findTransition(
  from: BypassState,
  to: BypassState,
): TransitionRule | null {
  return TRANSITIONS.find((r) => r.from.includes(from) && r.to === to) ?? null;
}

/** Every state reachable from here, regardless of whether conditions are met. */
export function reachableStates(from: BypassState): BypassState[] {
  return TRANSITIONS.filter((r) => r.from.includes(from)).map((r) => r.to);
}

function checkRequirement(
  requirement: TransitionRequirement,
  bypassCase: BypassCase,
  policy: BypassPolicy,
  now: Date,
): { met: boolean; detail: string } {
  switch (requirement) {
    case "event_sufficiently_supported": {
      const result = evaluateEvent(bypassCase, policy, now);
      return {
        met: result.sufficientlySupported,
        detail: result.sufficientlySupported
          ? `Evidence is ${result.confidence}.`
          : result.missingEvidence.length > 0
            ? `Missing: ${result.missingEvidence.join("; ")}.`
            : result.conflicts.join(" "),
      };
    }
    case "quorum_satisfied": {
      const result = evaluateQuorum(bypassCase, policy, now);
      return {
        met: result.satisfied,
        detail: result.satisfied
          ? "Required confirmation classes are in and independent."
          : (result.missing[0]?.nextAction ??
            result.conflicts.find((c) => c.freezes)?.detail ??
            "Independence is not satisfied."),
      };
    }
    case "no_active_dispute": {
      const disputed = hasActiveDispute(bypassCase);
      return {
        met: !disputed,
        detail: disputed
          ? `An open dispute freezes this case: ${bypassCase.disputes.find((d) => !d.resolvedAt)?.summary ?? ""}`
          : "No dispute is open.",
      };
    }
    case "capabilities_pre_authorized": {
      const preAuthorized = new Set(
        policy.temporaryCapabilities.map((g) => g.capability),
      );
      const unauthorized = bypassCase.grants.filter(
        (g) =>
          !preAuthorized.has(g.capability) ||
          policy.prohibitedCapabilities.includes(g.capability),
      );
      return {
        met: unauthorized.length === 0,
        detail:
          unauthorized.length === 0
            ? "Every requested capability was pre-authorized by the owner."
            : `Not pre-authorized: ${unauthorized.map((g) => g.capability).join(", ")}.`,
      };
    }
    case "transition_objective_set": {
      const objective = bypassCase.objective;
      const bounded = Boolean(
        objective?.endsAt && objective.transitionLeadName,
      );
      return {
        met: bounded,
        detail: bounded
          ? `${objective!.label}, ending ${objective!.endsAt.slice(0, 10)}, led by ${objective!.transitionLeadName}.`
          : "A transition needs an objective, a named lead and an end date. Preparation periods are never open-ended.",
      };
    }
    case "restoration_evidence_verified": {
      const result = evaluateRestoration(bypassCase, policy, now);
      return {
        met: result.supported,
        detail: result.supported
          ? "Restoration evidence is verified and reviewed."
          : `Missing: ${result.missing.join("; ")}`,
      };
    }
    case "cooling_off_elapsed": {
      /* Non-planned paths carry no cooling-off period; an emergency does not
         wait on a timer the owner set for a voluntary sale. */
      if (!bypassCase.coolingOffEndsAt)
        return { met: true, detail: "No cooling-off period applies." };
      const met =
        new Date(bypassCase.coolingOffEndsAt).getTime() <= now.getTime();
      return {
        met,
        detail: met
          ? "The cooling-off period has passed."
          : `Cooling off until ${bypassCase.coolingOffEndsAt.slice(0, 10)}. The owner can still revoke without consequence.`,
      };
    }
    case "external_authorizations_complete": {
      const outstanding = bypassCase.externalAuthorizations.filter(
        (a) => a.status !== "granted",
      );
      return {
        met: outstanding.length === 0,
        detail:
          outstanding.length === 0
            ? "Every outside institution has authorized its side."
            : `Waiting on ${outstanding.map((a) => a.counterparty).join(", ")}.`,
      };
    }
    case "step_up_authentication": {
      const at = bypassCase.reviewerStepUpAt;
      if (!at)
        return {
          met: false,
          detail:
            "This action requires re-authentication with a phishing-resistant security key.",
        };
      const fresh =
        now.getTime() - new Date(at).getTime() <=
        STEP_UP_FRESHNESS_HOURS * HOUR_MS;
      return {
        met: fresh,
        detail: fresh
          ? "Re-authenticated with a security key."
          : `Re-authentication is older than ${STEP_UP_FRESHNESS_HOURS} hours and must be repeated.`,
      };
    }
    case "not_expired": {
      const { expired } = evaluateExpiration(bypassCase, now);
      return {
        met: !expired,
        detail: expired
          ? "The activation window has already expired."
          : "The activation window is open.",
      };
    }
  }
}

/**
 * Can this actor move this case to this state right now?
 *
 * Fails closed in three separate ways: no rule for the pair, the actor class is
 * not permitted, or a requirement is unmet. Each returns a reason a person can
 * act on, not a boolean.
 */
export function evaluateTransition(
  bypassCase: BypassCase,
  to: BypassState,
  actor: ActorClass,
  policy: BypassPolicy,
  now: Date,
): TransitionDecision {
  const rule = findTransition(bypassCase.state, to);
  if (!rule) {
    return {
      allowed: false,
      rule: null,
      unmet: [],
      explanation: [
        `There is no path from ${bypassCase.state} to ${to}. Bypass has no route that skips review.`,
      ],
    };
  }
  if (TERMINAL_STATES.includes(bypassCase.state) && to !== "archived") {
    return {
      allowed: false,
      rule,
      unmet: [],
      explanation: [
        `${bypassCase.state} is terminal. Open a new case instead.`,
      ],
    };
  }
  if (!rule.actors.includes(actor)) {
    return {
      allowed: false,
      rule,
      unmet: [],
      explanation: [
        `"${rule.label}" is limited to: ${rule.actors.join(", ")}. This actor is ${actor}.`,
      ],
    };
  }

  const unmet: TransitionRequirement[] = [];
  const explanation: string[] = [];
  for (const requirement of rule.requires) {
    const { met, detail } = checkRequirement(
      requirement,
      bypassCase,
      policy,
      now,
    );
    if (!met) unmet.push(requirement);
    explanation.push(
      `${met ? "✓" : "✗"} ${REQUIREMENT_LABELS[requirement]} — ${detail}`,
    );
  }

  return { allowed: unmet.length === 0, rule, unmet, explanation };
}

export interface TransitionRequest {
  to: BypassState;
  actor: ActorClass;
  actorName: string;
  reason: string;
  /** Idempotency key. A repeated request is recorded once and applied once. */
  requestId: string;
  requestMetadata?: string;
  origin?: "manual" | "automated";
}

export interface TransitionOutcome {
  case: BypassCase;
  decision: TransitionDecision;
  applied: boolean;
  /** True when this exact request had already been applied. */
  duplicate: boolean;
}

/**
 * Apply a transition, or refuse it. Pure: returns a new case, never mutates.
 *
 * A refused transition still produces an audit event — attempts are as
 * interesting as successes when the threat model is insider escalation.
 */
export function applyTransition(
  bypassCase: BypassCase,
  request: TransitionRequest,
  policy: BypassPolicy,
  now: Date,
): TransitionOutcome {
  const alreadyApplied = bypassCase.audit.some(
    (e) => e.id === request.requestId && e.newState === request.to,
  );
  if (alreadyApplied) {
    return {
      case: bypassCase,
      decision: {
        allowed: true,
        rule: findTransition(bypassCase.state, request.to),
        unmet: [],
        explanation: [
          "This request was already applied. Replaying it changes nothing.",
        ],
      },
      applied: false,
      duplicate: true,
    };
  }

  const decision = evaluateTransition(
    bypassCase,
    request.to,
    request.actor,
    policy,
    now,
  );

  const event: BypassAuditEvent = {
    id: request.requestId,
    caseId: bypassCase.id,
    actorName: request.actorName,
    actorClass: request.actor,
    event: decision.allowed
      ? (decision.rule?.label ?? `Move to ${request.to}`)
      : `Refused: ${decision.rule?.label ?? `move to ${request.to}`}`,
    previousState: bypassCase.state,
    newState: decision.allowed ? request.to : bypassCase.state,
    reason: decision.allowed
      ? request.reason
      : `${request.reason} — refused. ${decision.explanation.join(" ")}`,
    evidenceIds: bypassCase.evidence.map((e) => e.id),
    policyVersion: policy.version,
    at: now.toISOString(),
    requestMetadata: request.requestMetadata ?? "unrecorded",
    origin: request.origin ?? "manual",
  };

  return {
    case: {
      ...bypassCase,
      state: decision.allowed ? request.to : bypassCase.state,
      audit: [event, ...bypassCase.audit],
    },
    decision,
    applied: decision.allowed,
    duplicate: false,
  };
}

/**
 * The one thing to do next (§23, §27). Returns a specific action with the
 * state it would move the case to, never "manage" or "continue".
 */
export function nextAction(
  bypassCase: BypassCase,
  policy: BypassPolicy,
  now: Date,
): { label: string; detail: string; target: BypassState | null } {
  if (hasActiveDispute(bypassCase)) {
    const dispute = bypassCase.disputes.find((d) => !d.resolvedAt)!;
    return {
      label: "Resolve the dispute",
      detail: `${dispute.summary} Nothing further opens until a reviewer records a resolution.`,
      target: "under_review",
    };
  }

  switch (bypassCase.state) {
    case "not_configured":
      return {
        label: "Configure who can act if you cannot",
        detail:
          "Choose the events, the people who confirm them, and the access that would open.",
        target: "configured",
      };
    case "configured":
      return {
        label: "Start monitoring",
        detail: "Orion watches for a qualifying event. No access changes.",
        target: "monitoring",
      };
    case "monitoring":
      return {
        label: "Nothing to do",
        detail:
          "Bypass is watching. Review the policy when your operator or advisors change.",
        target: null,
      };
    case "event_reported":
      return {
        label: "Request evidence",
        detail:
          "Ask the accepted issuers for the records that establish the event.",
        target: "evidence_pending",
      };
    case "evidence_pending": {
      const result = evaluateEvent(bypassCase, policy, now);
      return result.sufficientlySupported
        ? {
            label: "Open confirmations",
            detail:
              "The event is supported. Ask the designated people to confirm.",
            target: "quorum_pending",
          }
        : {
            label: `Obtain ${result.missingEvidence[0] ?? "the missing evidence"}`,
            detail: result.explanation[result.explanation.length - 1] ?? "",
            target: null,
          };
    }
    case "quorum_pending": {
      const result = evaluateQuorum(bypassCase, policy, now);
      return result.satisfied
        ? {
            label: "Send to review",
            detail:
              "Confirmations are in. A human checks authority and conflicts.",
            target: "under_review",
          }
        : {
            label:
              result.missing[0]?.nextAction ??
              "Resolve the confirmation conflict",
            detail:
              result.explanation.find((e) => e.startsWith("Independence")) ??
              "",
            target: null,
          };
    }
    case "under_review":
      return {
        label: "Preview and approve limited activation",
        detail:
          "Review exactly which capabilities would open, for whom, with what limits and expiry.",
        target: "approved_limited",
      };
    case "approved_limited":
      return {
        label: "Set a transition objective",
        detail:
          "Decide what this period is for and when it ends. Preparation periods are never open-ended.",
        target: "transition_preparation",
      };
    case "transition_preparation": {
      const blocked = bypassCase.externalAuthorizations.filter(
        (a) => a.status !== "granted",
      );
      return {
        label: blocked[0]
          ? `Start the ${blocked[0].counterparty} authorization`
          : "Mark ready for execution",
        detail: blocked[0]
          ? `${blocked[0].what} — typically ${blocked[0].typicalLeadTime}. Orion cannot do this for you.`
          : "Every outside authorization is in place.",
        target: blocked[0]
          ? "external_authorization_pending"
          : "ready_for_execution",
      };
    }
    case "external_authorization_pending": {
      const blocked = bypassCase.externalAuthorizations.find(
        (a) => a.status !== "granted",
      );
      return {
        label: blocked
          ? `Follow up with ${blocked.counterparty}`
          : "Mark ready for execution",
        detail: blocked
          ? `${blocked.what}${blocked.blocker ? ` — ${blocked.blocker}` : ""}`
          : "Outside authorizations are complete.",
        target: blocked ? null : "ready_for_execution",
      };
    }
    case "ready_for_execution":
      return {
        label: "Export the case package for your attorney",
        detail:
          "The legal steps happen outside Orion. Record the signed documents here afterwards.",
        target: null,
      };
    case "executed_externally":
      return {
        label: "Archive the case",
        detail: "The record stays exportable.",
        target: "archived",
      };
    case "owner_restored":
      return {
        label: "Resume monitoring",
        detail: "Handback is complete. Bypass goes back to watching.",
        target: "monitoring",
      };
    case "disputed":
    case "revoked":
    case "expired":
    case "rejected":
    case "archived":
      return {
        label: "Nothing to do",
        detail: "This case is closed. Open a new one if circumstances change.",
        target: bypassCase.state === "archived" ? null : "archived",
      };
  }
}
