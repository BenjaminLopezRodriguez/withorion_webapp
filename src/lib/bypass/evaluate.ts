/**
 * Orion Bypass — pure evaluators.
 *
 * Nothing here mutates, calls a network, reads a clock it was not given, or
 * returns a score. Every result carries the evidence it used, what is missing,
 * what conflicts, and what to do next (§64). A "confidence" is a named band
 * with a stated basis, never a percentage.
 *
 * Relative `.ts` imports so these modules run unchanged under
 * `node --experimental-strip-types` in bypass.check.ts.
 */
import {
  CAPABILITY_LABELS,
  CONFIRMER_CLASS_LABELS,
  EVIDENCE_TYPE_LABELS,
  FINANCIAL_INTEREST_LABELS,
  ISSUER_CLASS_LABELS,
  SIGNAL_LABELS,
  VERIFICATION_LABELS,
  VERIFICATION_ORDER,
  type BypassCase,
  type BypassEvidence,
  type BypassPolicy,
  type CapabilityGrant,
  type ConfirmationConflict,
  type ConfirmationSummary,
  type EventConfidence,
  type EventEvaluation,
  type EvidenceRequirement,
  type MissingConfirmation,
  type QuorumEvaluation,
  type QuorumRequirementResult,
  type ResolvedCapability,
  type RestorationEvaluation,
} from "./types.ts";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

function parse(iso: string) {
  return new Date(iso).getTime();
}

function plural(n: number, one: string, many = `${one}s`) {
  return n === 1 ? one : many;
}

/* --------------------------------------------------------------- evidence */

/** The date this evidence stops counting, from its own expiry or the policy. */
export function evidenceExpiryAt(
  evidence: BypassEvidence,
  requirement: EvidenceRequirement | null,
): number | null {
  const own = evidence.expiresAt ? parse(evidence.expiresAt) : null;
  const byPolicy =
    requirement?.validityDays != null
      ? parse(evidence.issuedAt) + requirement.validityDays * DAY_MS
      : null;
  if (own == null) return byPolicy;
  if (byPolicy == null) return own;
  return Math.min(own, byPolicy);
}

function matchesRequirement(
  evidence: BypassEvidence,
  requirement: EvidenceRequirement,
) {
  return (
    requirement.acceptedTypes.includes(evidence.type) &&
    requirement.acceptedIssuerClasses.includes(evidence.issuerClass)
  );
}

/**
 * Establishes the event only when verified and unexpired. `submitted` and
 * `verification_pending` deliberately do not count: a document that has been
 * uploaded is not a document that has been checked.
 */
function isLive(
  evidence: BypassEvidence,
  requirement: EvidenceRequirement | null,
  now: number,
) {
  if (evidence.status !== "verified") return false;
  const expiry = evidenceExpiryAt(evidence, requirement);
  return expiry == null || expiry > now;
}

/**
 * Evidence evaluation for the case's event type.
 *
 * Confidence bands, and what each actually means:
 *   insufficient — nothing verified establishes the event
 *   limited      — reports or supporting documents only, no primary record
 *   moderate     — a primary record is verified
 *   strong       — a primary record plus corroboration from a second issuer class
 */
export function evaluateEvent(
  bypassCase: BypassCase,
  policy: BypassPolicy,
  now: Date,
): EventEvaluation {
  const at = now.getTime();
  const requirements = policy.requiredEvidence.filter(
    (r) => r.eventType === bypassCase.eventType,
  );

  const evidenceUsed: string[] = [];
  const missingEvidence: string[] = [];
  const conflicts: string[] = [];
  const explanation: string[] = [];
  const usedIssuerClasses = new Set<string>();
  const expiries: number[] = [];

  let satisfiedPrimary = 0;
  let satisfiedSupporting = 0;
  let allRequiredSatisfied = true;

  for (const requirement of requirements) {
    const candidates = bypassCase.evidence.filter((e) =>
      matchesRequirement(e, requirement),
    );
    const live = candidates.filter((e) => isLive(e, requirement, at));

    if (live.length > 0) {
      for (const e of live) {
        evidenceUsed.push(e.id);
        usedIssuerClasses.add(e.issuerClass);
        const expiry = evidenceExpiryAt(e, requirement);
        if (expiry != null) expiries.push(expiry);
      }
      if (requirement.weight === "primary") satisfiedPrimary += 1;
      else satisfiedSupporting += 1;
      const first = live[0]!;
      explanation.push(
        `${requirement.label}: satisfied by ${EVIDENCE_TYPE_LABELS[first.type].toLowerCase()} from ${first.issuerName} (${ISSUER_CLASS_LABELS[first.issuerClass].toLowerCase()}).`,
      );
      continue;
    }

    if (requirement.required) allRequiredSatisfied = false;
    missingEvidence.push(requirement.label);

    const pending = candidates.filter(
      (e) => e.status === "submitted" || e.status === "verification_pending",
    );
    const stale = candidates.filter((e) => {
      if (e.status === "expired") return true;
      if (e.status !== "verified") return false;
      const expiry = evidenceExpiryAt(e, requirement);
      return expiry != null && expiry <= at;
    });
    const withdrawn = candidates.filter(
      (e) => e.status === "withdrawn" || e.status === "rejected",
    );

    for (const e of withdrawn) {
      conflicts.push(
        `${EVIDENCE_TYPE_LABELS[e.type]} from ${e.issuerName} was ${e.status === "withdrawn" ? "withdrawn by its issuer" : "rejected in review"}.`,
      );
    }
    for (const e of stale) {
      conflicts.push(
        `${EVIDENCE_TYPE_LABELS[e.type]} from ${e.issuerName} has expired and must be renewed before it counts again.`,
      );
    }
    if (pending.length > 0) {
      explanation.push(
        `${requirement.label}: ${pending.length} ${plural(pending.length, "document")} submitted, none verified yet.`,
      );
    } else if (stale.length === 0 && withdrawn.length === 0) {
      explanation.push(`${requirement.label}: nothing submitted.`);
    }
  }

  /* An issuer outside the accepted classes is the failure mode this product
     exists to prevent: a loved one is not a physician, and a physician is not a
     court. Name it rather than silently ignoring the document. */
  for (const e of bypassCase.evidence) {
    const relevant = requirements.some((r) => r.acceptedTypes.includes(e.type));
    const acceptedSomewhere = requirements.some((r) =>
      matchesRequirement(e, r),
    );
    if (relevant && !acceptedSomewhere) {
      conflicts.push(
        `${EVIDENCE_TYPE_LABELS[e.type]} from ${e.issuerName} cannot establish this event — ${ISSUER_CLASS_LABELS[e.issuerClass].toLowerCase()} is not an accepted issuer for it under this policy.`,
      );
    }
  }

  let confidence: EventConfidence;
  if (satisfiedPrimary === 0) {
    confidence =
      satisfiedSupporting > 0 || evidenceUsed.length > 0
        ? "limited"
        : "insufficient";
  } else if (usedIssuerClasses.size >= 2) {
    confidence = "strong";
  } else {
    confidence = "moderate";
  }
  /* Unresolved conflicts cap confidence — a withdrawn attestation is not
     cured by the documents that remain. */
  if (conflicts.length > 0 && confidence === "strong") confidence = "moderate";
  if (conflicts.length > 0 && confidence === "moderate") confidence = "limited";

  const sufficientlySupported =
    requirements.length > 0 && allRequiredSatisfied && conflicts.length === 0;

  if (!sufficientlySupported && missingEvidence.length > 0) {
    explanation.push(
      `Still needed: ${missingEvidence.join("; ")}. Until then no consequential access opens.`,
    );
  }
  if (sufficientlySupported) {
    explanation.push(
      `The event is established for continuity purposes only. It does not establish who may manage or transfer the business.`,
    );
  }

  return {
    eventType: bypassCase.eventType,
    sufficientlySupported,
    evidenceUsed,
    missingEvidence,
    conflicts,
    expiresAt:
      expiries.length > 0
        ? new Date(Math.min(...expiries)).toISOString()
        : undefined,
    confidence,
    explanation,
  };
}

/* ----------------------------------------------------------------- quorum */

/** Confirmations Orion refuses to count, and the reason it gives the reviewer. */
function countability(
  confirmation: BypassCase["confirmations"][number],
  policy: BypassPolicy,
): { counted: boolean; reason: string } {
  if (confirmation.decision === "pending")
    return { counted: false, reason: "Has not responded yet." };
  if (confirmation.decision === "declined")
    return { counted: false, reason: "Declined to confirm." };
  if (confirmation.decision === "abstained")
    return {
      counted: false,
      reason:
        "Abstained. Abstention is always available and is never penalised.",
    };
  if (confirmation.decision === "withdrawn")
    return { counted: false, reason: "Withdrew an earlier confirmation." };
  if (!confirmation.coercionAttested)
    return {
      counted: false,
      reason: "Did not attest that the confirmation is free of pressure.",
    };
  if (!confirmation.scopeAcknowledged)
    return {
      counted: false,
      reason:
        "Has not acknowledged what Bypass would open, or that it grants no ownership.",
    };
  if (confirmation.financialInterest === "undisclosed")
    return {
      counted: false,
      reason: "Has not disclosed whether they benefit from this transition.",
    };
  const freezing = confirmation.signals.filter((s) =>
    policy.disputePolicy.freezeOnSignals.includes(s),
  );
  if (freezing.length > 0)
    return {
      counted: false,
      reason: `Held for review: ${freezing.map((s) => SIGNAL_LABELS[s].toLowerCase()).join("; ")}.`,
    };
  return { counted: true, reason: "Counted." };
}

/**
 * Quorum evaluation. Deliberately not a count.
 *
 * A quorum of people who all inherit is the attack pattern CFPB describes, not
 * a control. Rules are satisfied by *class*, each confirmer satisfies at most
 * one rule, and independence is evaluated structurally across interest groups.
 */
export function evaluateQuorum(
  bypassCase: BypassCase,
  policy: BypassPolicy,
  _now: Date,
): QuorumEvaluation {
  const rules = policy.quorum.filter((r) =>
    r.eventTypes.includes(bypassCase.eventType),
  );

  const received: ConfirmationSummary[] = bypassCase.confirmations.map((c) => {
    const { counted, reason } = countability(c, policy);
    return {
      confirmationId: c.id,
      name: c.confirmerName,
      confirmerClass: c.confirmerClass,
      decision: c.decision,
      financialInterest: c.financialInterest,
      interestGroup: c.interestGroup,
      verificationLevel: c.verificationLevel,
      counted,
      reason,
    };
  });

  /* Greedy assignment: strictest rules first, so a single independent
     professional is not spent satisfying a rule a relative could have met. */
  const ordered = [...rules].sort(
    (a, b) =>
      Number(b.mustBeIndependent) - Number(a.mustBeIndependent) ||
      VERIFICATION_ORDER[b.minVerification] -
        VERIFICATION_ORDER[a.minVerification],
  );

  const claimed = new Set<string>();
  const results = new Map<string, QuorumRequirementResult>();

  for (const rule of ordered) {
    const eligible = bypassCase.confirmations.filter((c) => {
      if (claimed.has(c.id)) return false;
      if (!received.find((r) => r.confirmationId === c.id)?.counted)
        return false;
      if (c.confirmerClass !== rule.requiredClass) return false;
      if (
        VERIFICATION_ORDER[c.verificationLevel] <
        VERIFICATION_ORDER[rule.minVerification]
      )
        return false;
      if (rule.mustBeIndependent && c.financialInterest !== "none")
        return false;
      return true;
    });

    const used = eligible.slice(0, rule.count);
    for (const c of used) claimed.add(c.id);

    results.set(rule.id, {
      ruleId: rule.id,
      label: rule.label,
      requiredClass: rule.requiredClass,
      required: rule.count,
      satisfiedBy: used.map((c) => c.confirmerName),
      satisfied: used.length >= rule.count,
    });
  }

  const required = rules.map((r) => results.get(r.id)!);

  const missing: MissingConfirmation[] = [];
  for (const rule of rules) {
    const result = results.get(rule.id)!;
    if (result.satisfied) continue;
    const stillNeeded = rule.count - result.satisfiedBy.length;
    const independence = rule.mustBeIndependent
      ? " with no financial interest in the outcome"
      : "";
    missing.push({
      ruleId: rule.id,
      requiredClass: rule.requiredClass,
      stillNeeded,
      nextAction: `Ask ${stillNeeded} more ${CONFIRMER_CLASS_LABELS[rule.requiredClass].toLowerCase()}${independence} to confirm, verified with ${VERIFICATION_LABELS[rule.minVerification].toLowerCase()}.`,
    });
  }

  const conflicts = detectConfirmationConflicts(bypassCase, policy);

  const countedConfirmations = bypassCase.confirmations.filter(
    (c) => received.find((r) => r.confirmationId === c.id)?.counted,
  );
  const groups = new Set(countedConfirmations.map((c) => c.interestGroup));
  const hasDisinterested = countedConfirmations.some(
    (c) => c.financialInterest === "none",
  );
  const independenceSatisfied = groups.size >= 2 && hasDisinterested;

  const freezing = conflicts.filter((c) => c.freezes);
  const satisfied =
    rules.length > 0 &&
    required.every((r) => r.satisfied) &&
    independenceSatisfied &&
    freezing.length === 0;

  const explanation: string[] = [];
  for (const r of required) {
    explanation.push(
      r.satisfied
        ? `${r.label}: satisfied by ${r.satisfiedBy.join(", ")}.`
        : `${r.label}: ${r.required - r.satisfiedBy.length} still needed.`,
    );
  }
  explanation.push(
    independenceSatisfied
      ? `Independence met: confirmations come from ${groups.size} separate interest ${plural(groups.size, "group")}, including at least one person with nothing to gain.`
      : groups.size < 2
        ? `Independence not met: every counted confirmation comes from the same interest group. Confirmations from people who share an outcome are not independent, however many there are.`
        : `Independence not met: no counted confirmer has disclosed that they have nothing to gain from this transition.`,
  );
  if (freezing.length > 0) {
    explanation.push(
      `Escalation is frozen: ${freezing.map((c) => c.detail).join(" ")}`,
    );
  }

  return {
    satisfied,
    required,
    received,
    missing,
    conflicts,
    independenceSatisfied,
    explanation,
  };
}

/**
 * Conflict detection. Every finding is a condition to review, never an
 * accusation — FINRA 2165's temporary-hold pattern rather than a fraud verdict.
 */
export function detectConfirmationConflicts(
  bypassCase: BypassCase,
  policy: BypassPolicy,
): ConfirmationConflict[] {
  const conflicts: ConfirmationConflict[] = [];
  const confirmations = bypassCase.confirmations;

  const confirmed = confirmations.filter((c) => c.decision === "confirmed");
  const declined = confirmations.filter((c) => c.decision === "declined");
  if (confirmed.length > 0 && declined.length > 0) {
    conflicts.push({
      confirmationIds: [...confirmed, ...declined].map((c) => c.id),
      kind: "declined_confirmation",
      detail: `${declined.map((c) => c.confirmerName).join(" and ")} declined while others confirmed. Material disagreement stops escalation until a reviewer resolves it.`,
      freezes: true,
    });
  }

  for (const c of confirmations.filter((x) => x.decision === "withdrawn")) {
    conflicts.push({
      confirmationIds: [c.id],
      kind: "withdrawn_confirmation",
      detail: `${c.confirmerName} withdrew an earlier confirmation.`,
      freezes: false,
    });
  }

  for (const c of confirmations.filter(
    (x) => x.financialInterest === "undisclosed",
  )) {
    conflicts.push({
      confirmationIds: [c.id],
      kind: "undisclosed_conflict",
      detail: `${c.confirmerName} has not disclosed whether they benefit from this transition.`,
      freezes: false,
    });
  }

  for (const c of confirmations.filter(
    (x) => x.decision === "confirmed" && !x.coercionAttested,
  )) {
    conflicts.push({
      confirmationIds: [c.id],
      kind: "coercion_not_attested",
      detail: `${c.confirmerName} confirmed without attesting the decision was free of pressure.`,
      freezes: false,
    });
  }

  /* Two counted confirmations that move together are one confirmation. */
  const byGroup = new Map<string, string[]>();
  for (const c of confirmed) {
    byGroup.set(c.interestGroup, [
      ...(byGroup.get(c.interestGroup) ?? []),
      c.confirmerName,
    ]);
  }
  for (const [group, names] of byGroup) {
    if (names.length < 2) continue;
    conflicts.push({
      confirmationIds: confirmed
        .filter((c) => c.interestGroup === group)
        .map((c) => c.id),
      kind: "duplicate_interest",
      detail: `${names.join(", ")} share the same interest in the outcome (${group.replace(/_/g, " ")}), so together they count as one independent voice.`,
      freezes: false,
    });
  }

  for (const c of confirmed) {
    if (
      c.financialInterest === "proposed_buyer" ||
      c.signals.includes("confirmer_is_proposed_buyer")
    ) {
      conflicts.push({
        confirmationIds: [c.id],
        kind: "buyer_confirming_own_purchase",
        detail: `${c.confirmerName} is confirming a transition in which they are the proposed buyer. ${FINANCIAL_INTEREST_LABELS.proposed_buyer} — this requires an independent reviewer.`,
        freezes: policy.disputePolicy.freezeOnSignals.includes(
          "confirmer_is_proposed_buyer",
        ),
      });
    }
  }

  for (const c of confirmations) {
    const flagged = c.signals.filter(
      (s) => s !== "confirmer_is_proposed_buyer",
    );
    if (flagged.length === 0) continue;
    conflicts.push({
      confirmationIds: [c.id],
      kind: "security_signal",
      detail: `${c.confirmerName}: ${flagged.map((s) => SIGNAL_LABELS[s].toLowerCase()).join("; ")}.`,
      freezes: flagged.some((s) =>
        policy.disputePolicy.freezeOnSignals.includes(s),
      ),
    });
  }

  return conflicts;
}

/* ----------------------------------------------------------- capabilities */

export function hasActiveDispute(bypassCase: BypassCase) {
  return bypassCase.disputes.some((d) => d.resolvedAt === null);
}

/** Activation always ends. Stale evidence never runs the business forever. */
export function evaluateExpiration(bypassCase: BypassCase, now: Date) {
  const expiresAt = bypassCase.activationExpiresAt;
  if (!expiresAt)
    return { expired: false, expiresAt: null, daysRemaining: null };
  const remaining = parse(expiresAt) - now.getTime();
  return {
    expired: remaining <= 0,
    expiresAt,
    daysRemaining: Math.ceil(remaining / DAY_MS),
  };
}

function limitSentence(grant: CapabilityGrant) {
  return grant.limit == null
    ? ""
    : ` up to $${grant.limit.toLocaleString("en-US")}`;
}

/**
 * Capability resolution — evaluated one capability at a time. There is no
 * single switch, and there is no state in which a prohibited capability
 * becomes available because enough people agreed.
 */
export function resolveCapabilities(
  bypassCase: BypassCase,
  policy: BypassPolicy,
  now: Date,
): ResolvedCapability[] {
  const { expired } = evaluateExpiration(bypassCase, now);
  const frozen =
    hasActiveDispute(bypassCase) &&
    !policy.disputePolicy.retainOperatingAccessWhileFrozen;
  const at = now.getTime();

  const preAuthorized = new Map(
    policy.temporaryCapabilities.map((g) => [g.capability, g]),
  );

  const resolved: ResolvedCapability[] = bypassCase.grants.map((grant) => {
    const label = CAPABILITY_LABELS[grant.capability];
    const base = {
      capability: grant.capability,
      label,
      assigneeName: grant.assigneeName,
      limit: grant.limit,
      sourceOfAuthority: grant.sourceOfAuthority,
      expiresAt: grant.expiresAt,
      externalDependency: grant.externalDependency,
    };

    if (policy.prohibitedCapabilities.includes(grant.capability)) {
      return {
        ...base,
        status: "prohibited" as const,
        consequence: `Nobody can do this through Orion, in any state of this case.`,
        reason: `This capability is on the policy's prohibited list. It requires ${grant.externalDependency ?? "authorization outside Orion"}.`,
      };
    }
    if (!preAuthorized.has(grant.capability)) {
      return {
        ...base,
        status: "prohibited" as const,
        consequence: `Not available. ${grant.assigneeName} cannot do this through Orion.`,
        reason: `The owner never pre-authorized this capability. Bypass can only open access that was configured in advance.`,
      };
    }
    if (
      grant.externalDependency &&
      !bypassCase.externalAuthorizations.some(
        (a) =>
          a.counterparty === grant.externalDependency && a.status === "granted",
      )
    ) {
      return {
        ...base,
        status: "pending_external_authorization" as const,
        consequence: `${grant.assigneeName} can prepare this, but cannot complete it until ${grant.externalDependency} authorizes their side.`,
        reason: `Orion has done what it can. ${grant.externalDependency} has its own authorization process and its own timeline.`,
      };
    }
    if (frozen) {
      return {
        ...base,
        status: "prepared_by_orion" as const,
        consequence: `Held. ${grant.assigneeName} cannot use this while the case is disputed.`,
        reason: `An open dispute freezes escalation under this policy.`,
      };
    }
    if (expired) {
      return {
        ...base,
        status: "prepared_by_orion" as const,
        consequence: `Closed. The activation window ended, so ${grant.assigneeName} no longer has this access.`,
        reason: `Activation expired on ${bypassCase.activationExpiresAt}. Renewing requires fresh evidence and a new review.`,
      };
    }
    if (grant.expiresAt && parse(grant.expiresAt) <= at) {
      return {
        ...base,
        status: "prepared_by_orion" as const,
        consequence: `Closed. This grant expired on ${grant.expiresAt}.`,
        reason: `Each grant carries its own expiry independently of the case.`,
      };
    }
    if (!grant.activeIn.includes(bypassCase.state)) {
      return {
        ...base,
        status: "prepared_by_orion" as const,
        consequence: `Staged. ${grant.assigneeName} does not have this yet.`,
        reason: `This grant opens only in: ${grant.activeIn.join(", ")}. The case is currently ${bypassCase.state}.`,
      };
    }
    return {
      ...base,
      status: "enabled_in_orion" as const,
      consequence: `${grant.assigneeName} can ${label.toLowerCase()}${limitSentence(grant)} without you.`,
      reason: `Pre-authorized by the owner under ${grant.sourceOfAuthority}.`,
    };
  });

  /* Prohibited capabilities are rendered too, so the boundary is visible
     rather than merely absent (§65). An external authorization that has been
     granted is recorded as executed outside Orion — never as an Orion power. */
  for (const capability of policy.prohibitedCapabilities) {
    if (resolved.some((r) => r.capability === capability)) continue;
    const authorization = bypassCase.externalAuthorizations.find((a) =>
      a.what
        .toLowerCase()
        .includes(CAPABILITY_LABELS[capability].toLowerCase()),
    );
    const executed = authorization?.status === "granted";
    resolved.push({
      capability,
      label: CAPABILITY_LABELS[capability],
      status: executed ? "executed_externally" : "prohibited",
      assigneeName: null,
      limit: null,
      sourceOfAuthority: executed
        ? `${authorization.counterparty}, outside Orion`
        : "Not available through Orion",
      expiresAt: null,
      externalDependency: authorization?.counterparty ?? null,
      consequence: executed
        ? `Completed outside Orion by ${authorization.counterparty} and recorded here for the audit trail.`
        : `Orion cannot do this and will not appear to. It requires ${authorization?.counterparty ?? "authority established outside Orion"}.`,
      reason: executed
        ? `Recorded, not performed. Orion holds the reference; the act happened elsewhere.`
        : `Prohibited by policy in every state, regardless of evidence or confirmations.`,
    });
  }

  return resolved;
}

/** Capabilities a person actually holds right now — the §68 headline. */
export function activeCapabilities(resolved: ResolvedCapability[]) {
  return resolved.filter((r) => r.status === "enabled_in_orion");
}

/* ------------------------------------------------------------ restoration */

/**
 * Restoration evaluation. Temporary incapacity must be reversible, and the
 * handback is the part that gets skipped — so it is modelled explicitly:
 * verify, notify, overlap, withdraw, record what is unfinished.
 */
export function evaluateRestoration(
  bypassCase: BypassCase,
  policy: BypassPolicy,
  now: Date,
): RestorationEvaluation {
  const restoration = bypassCase.restoration;
  const explanation: string[] = [];
  const missing: string[] = [];

  if (!restoration) {
    return {
      supported: false,
      missing: ["No restoration has been claimed."],
      withdrawals: [],
      unresolvedActions: [],
      handbackEndsAt: null,
      explanation: [
        "Restoration begins when the owner, or someone acting under the restoration policy, reports that the owner can manage business affairs again.",
      ],
    };
  }

  const at = now.getTime();
  const cited = bypassCase.evidence.filter((e) =>
    restoration.evidenceIds.includes(e.id),
  );
  const acceptable = cited.filter(
    (e) =>
      policy.restorationPolicy.acceptedTypes.includes(e.type) &&
      policy.restorationPolicy.acceptedIssuerClasses.includes(e.issuerClass) &&
      isLive(e, null, at),
  );

  if (acceptable.length === 0) {
    missing.push(
      `A verified capacity statement from ${policy.restorationPolicy.acceptedIssuerClasses.map((c) => ISSUER_CLASS_LABELS[c].toLowerCase()).join(" or ")}.`,
    );
  } else {
    explanation.push(
      `Restoration evidence: ${acceptable.map((e) => `${EVIDENCE_TYPE_LABELS[e.type].toLowerCase()} from ${e.issuerName}`).join("; ")}.`,
    );
  }

  if (!restoration.reviewerName || !restoration.reviewedAt) {
    missing.push(
      `Review by ${CONFIRMER_CLASS_LABELS[policy.restorationPolicy.reviewerClass].toLowerCase()}.`,
    );
  } else {
    explanation.push(
      `Reviewed by ${restoration.reviewerName} on ${restoration.reviewedAt.slice(0, 10)}.`,
    );
  }

  const withdrawals = activeCapabilities(
    resolveCapabilities(bypassCase, policy, now),
  ).map((c) => `${c.label} — ${c.assigneeName ?? "operator"}`);

  const handbackEndsAt = restoration.reviewedAt
    ? new Date(
        parse(restoration.reviewedAt) +
          policy.restorationPolicy.handbackWindowHours * HOUR_MS,
      ).toISOString()
    : null;

  if (handbackEndsAt) {
    explanation.push(
      `Temporary access stays open for ${policy.restorationPolicy.handbackWindowHours} hours after review so shifts already scheduled are not stranded, then closes automatically.`,
    );
  }
  if (withdrawals.length > 0) {
    explanation.push(
      `${withdrawals.length} ${plural(withdrawals.length, "capability", "capabilities")} will be withdrawn at handback.`,
    );
  }
  if (restoration.unresolvedActions.length > 0) {
    explanation.push(
      `${restoration.unresolvedActions.length} ${plural(restoration.unresolvedActions.length, "item")} the operator started will need the owner to pick ${plural(restoration.unresolvedActions.length, "it", "them")} up.`,
    );
  }

  return {
    supported: missing.length === 0,
    missing,
    withdrawals,
    unresolvedActions: restoration.unresolvedActions,
    handbackEndsAt,
    explanation,
  };
}
