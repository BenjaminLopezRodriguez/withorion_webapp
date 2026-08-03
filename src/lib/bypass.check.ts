// run: pnpm check:unit  (node --experimental-strip-types, no extra deps)
//
// Deterministic tests for the Bypass evaluators and state machine. Every case
// builds on the seed policy so the tests exercise the same rules the UI renders.
import assert from "node:assert/strict";

import {
  detectConfirmationConflicts,
  evaluateEvent,
  evaluateExpiration,
  evaluateQuorum,
  evaluateRestoration,
  resolveCapabilities,
} from "./bypass/evaluate.ts";
import {
  applyTransition,
  evaluateTransition,
  findTransition,
  nextAction,
} from "./bypass/machine.ts";
import {
  BYPASS_NOW,
  bypassPolicy,
  deathCase,
  incapacityCase,
  plannedTransferCase,
} from "./bypass/seed.ts";
import type {
  BypassCase,
  BypassConfirmation,
  BypassEvidence,
} from "./bypass/types.ts";

const NOW = BYPASS_NOW;

/** Structural clone helper — the evaluators are pure, so the seed must stay so. */
function withCase(base: BypassCase, patch: Partial<BypassCase>): BypassCase {
  return { ...base, ...patch };
}

function confirmation(
  base: BypassConfirmation,
  patch: Partial<BypassConfirmation>,
): BypassConfirmation {
  return { ...base, ...patch };
}

const rafael = incapacityCase.confirmations.find((c) => c.id === "cnf_rafael")!;
const nora = incapacityCase.confirmations.find((c) => c.id === "cnf_nora")!;
const amanda = incapacityCase.confirmations.find((c) => c.id === "cnf_amanda")!;

/* ================================================================ evidence */

// 1. Valid temporary-incapacity evidence: a physician attestation plus the
//    instrument that names who may act. Two issuer classes, so: strong.
{
  const result = evaluateEvent(incapacityCase, bypassPolicy, NOW);
  assert.equal(result.sufficientlySupported, true);
  assert.equal(result.confidence, "strong");
  assert.deepEqual(result.conflicts, []);
  assert.ok(result.evidenceUsed.includes("ev_attestation"));
  // The attestation expires before the case does — 14 days from issue.
  assert.equal(result.expiresAt?.slice(0, 10), "2026-08-11");
}

// 2. Valid death evidence establishes the event and nothing more. The executor
//    appointment is still pending, and the event is supported anyway — because
//    "who died" and "who may act" are separate questions.
{
  const result = evaluateEvent(deathCase, bypassPolicy, NOW);
  assert.equal(result.sufficientlySupported, true);
  assert.equal(result.confidence, "moderate"); // one issuer class only
  assert.ok(
    result.explanation.some((e) =>
      e.includes("does not establish who may manage or transfer"),
    ),
    "death evaluation must state that authority is unestablished",
  );
}

// 3. A death report with no official record is not a death. A social
//    confirmation can never establish it.
{
  const reported = withCase(deathCase, { evidence: [] });
  const result = evaluateEvent(reported, bypassPolicy, NOW);
  assert.equal(result.sufficientlySupported, false);
  assert.equal(result.confidence, "insufficient");
  assert.ok(result.missingEvidence.includes("Official record of death"));
}

// 4. Expired incapacity evidence stops counting on its own. Ten days later the
//    same attestation no longer supports the same case.
{
  const later = new Date("2026-08-13T09:00:00-07:00");
  const result = evaluateEvent(incapacityCase, bypassPolicy, later);
  assert.equal(result.sufficientlySupported, false);
  assert.ok(
    result.conflicts.some((c) => c.includes("expired")),
    "an expired attestation must surface as a conflict, not silence",
  );
}

// 5. A withdrawn medical attestation invalidates the event even though the
//    document is still on the case.
{
  const withdrawn = withCase(incapacityCase, {
    evidence: incapacityCase.evidence.map((e) =>
      e.id === "ev_attestation" ? { ...e, status: "withdrawn" as const } : e,
    ),
  });
  const result = evaluateEvent(withdrawn, bypassPolicy, NOW);
  assert.equal(result.sufficientlySupported, false);
  assert.ok(
    result.conflicts.some((c) => c.includes("withdrawn by its issuer")),
  );
}

// 6. A loved one cannot attest to incapacity. The issuer class is wrong, and
//    Orion says so rather than quietly ignoring the document.
{
  const familyAttestation: BypassEvidence = {
    ...incapacityCase.evidence[0]!,
    id: "ev_family_attestation",
    issuerName: "Rafael Ruiz",
    issuerClass: "other",
  };
  const wrongIssuer = withCase(incapacityCase, {
    evidence: [familyAttestation],
  });
  const result = evaluateEvent(wrongIssuer, bypassPolicy, NOW);
  assert.equal(result.sufficientlySupported, false);
  assert.ok(
    result.conflicts.some((c) => c.includes("not an accepted issuer")),
    "a non-accepted issuer must be named as a conflict",
  );
}

// 7. Planned transfer initiated by the authenticated owner needs no medical
//    evidence at all.
{
  const result = evaluateEvent(plannedTransferCase, bypassPolicy, NOW);
  assert.equal(result.sufficientlySupported, true);
  assert.deepEqual(result.missingEvidence, [
    "Advisor acknowledgement of the intended structure",
  ]);
}

/* ================================================================== quorum */

// 8. A valid mixed-class quorum: legal representative, independent
//    professional, family member — three separate interest groups.
{
  const result = evaluateQuorum(incapacityCase, bypassPolicy, NOW);
  assert.equal(result.satisfied, true);
  assert.equal(result.independenceSatisfied, true);
  assert.deepEqual(result.missing, []);
  // Marisol abstained and is recorded but not counted.
  const marisol = result.received.find((r) => r.name === "Marisol Vega")!;
  assert.equal(marisol.counted, false);
  assert.ok(marisol.reason.includes("Abstained"));
}

// 9. Several relatives and no independent confirmer is not a quorum, however
//    many relatives there are. This is the attack, not the control.
{
  const relativesOnly = withCase(incapacityCase, {
    confirmations: [
      rafael,
      confirmation(rafael, {
        id: "cnf_sibling",
        confirmerName: "Teresa Ruiz",
        relationshipRole: "Sibling",
      }),
      confirmation(rafael, {
        id: "cnf_child",
        confirmerName: "Julian Ruiz",
        relationshipRole: "Adult child",
      }),
    ],
  });
  const result = evaluateQuorum(relativesOnly, bypassPolicy, NOW);
  assert.equal(result.satisfied, false);
  assert.equal(result.independenceSatisfied, false);
  assert.ok(
    result.conflicts.some((c) => c.kind === "duplicate_interest"),
    "three people in one interest group must register as duplicate interest",
  );
  assert.ok(
    result.missing.some((m) => m.requiredClass === "independent_professional"),
  );
}

// 10. A legal representative plus a disputed family confirmation freezes the
//     case: material disagreement stops escalation.
{
  const disputed = withCase(incapacityCase, {
    confirmations: [
      nora,
      amanda,
      confirmation(rafael, { decision: "declined" }),
    ],
  });
  const result = evaluateQuorum(disputed, bypassPolicy, NOW);
  assert.equal(result.satisfied, false);
  const freeze = result.conflicts.find(
    (c) => c.kind === "declined_confirmation",
  );
  assert.ok(freeze);
  assert.equal(freeze.freezes, true);
}

// 11. A confirmation below the rule's verification floor does not satisfy it.
{
  const weak = withCase(incapacityCase, {
    confirmations: [
      confirmation(nora, { verificationLevel: "email" }),
      amanda,
      rafael,
    ],
  });
  const result = evaluateQuorum(weak, bypassPolicy, NOW);
  assert.equal(result.satisfied, false);
  assert.ok(result.missing.some((m) => m.ruleId === "q_incap_legal"));
}

// 12. An undisclosed conflict of interest is never counted.
{
  const undisclosed = withCase(incapacityCase, {
    confirmations: [
      nora,
      confirmation(amanda, { financialInterest: "undisclosed" }),
      rafael,
    ],
  });
  const result = evaluateQuorum(undisclosed, bypassPolicy, NOW);
  assert.equal(result.satisfied, false);
  assert.equal(result.independenceSatisfied, false);
  assert.ok(result.conflicts.some((c) => c.kind === "undisclosed_conflict"));
}

// 13. A confirmation without the anti-coercion attestation does not count.
{
  const pressured = withCase(incapacityCase, {
    confirmations: [
      nora,
      amanda,
      confirmation(rafael, { coercionAttested: false }),
    ],
  });
  const result = evaluateQuorum(pressured, bypassPolicy, NOW);
  assert.equal(result.satisfied, false);
  assert.ok(
    result.received
      .find((r) => r.name === "Rafael Ruiz")
      ?.reason.includes("pressure"),
  );
}

// 14. A withdrawn confirmation is recorded and stops counting.
{
  const withdrawn = withCase(incapacityCase, {
    confirmations: [
      nora,
      amanda,
      confirmation(rafael, { decision: "withdrawn" }),
    ],
  });
  const result = evaluateQuorum(withdrawn, bypassPolicy, NOW);
  assert.equal(result.satisfied, false);
  assert.ok(result.conflicts.some((c) => c.kind === "withdrawn_confirmation"));
}

// 15. A confirmer who is also the proposed buyer freezes the case under this
//     policy — and the seed's Marisol abstains rather than triggering it.
{
  const buyerConfirms = withCase(plannedTransferCase, {
    confirmations: plannedTransferCase.confirmations.map((c) =>
      c.id === "cnf_tr_marisol" ? { ...c, decision: "confirmed" as const } : c,
    ),
  });
  const conflicts = detectConfirmationConflicts(buyerConfirms, bypassPolicy);
  const buyerConflict = conflicts.find(
    (c) => c.kind === "buyer_confirming_own_purchase",
  );
  assert.ok(buyerConflict);
  assert.equal(buyerConflict.freezes, true);
  assert.equal(
    evaluateQuorum(buyerConfirms, bypassPolicy, NOW).satisfied,
    false,
  );

  // The seed itself is clean, because she abstained.
  assert.equal(
    evaluateQuorum(plannedTransferCase, bypassPolicy, NOW).satisfied,
    true,
  );
}

// 16. A compromised confirmer account raises a signal that holds the
//     confirmation for review rather than declaring fraud.
{
  const compromised = withCase(incapacityCase, {
    confirmations: [
      nora,
      amanda,
      confirmation(rafael, { signals: ["recent_account_recovery"] }),
    ],
  });
  const result = evaluateQuorum(compromised, bypassPolicy, NOW);
  const signal = result.conflicts.find((c) => c.kind === "security_signal");
  assert.ok(signal);
  // recent_account_recovery is not in this policy's freeze list — it raises
  // review, it does not stop the case on its own.
  assert.equal(signal.freezes, false);
  assert.equal(result.satisfied, true);
}

// 17. Evidence metadata conflict IS in the freeze list, so it stops the case.
{
  const frozen = withCase(incapacityCase, {
    confirmations: [
      nora,
      amanda,
      confirmation(rafael, { signals: ["evidence_metadata_conflict"] }),
    ],
  });
  const result = evaluateQuorum(frozen, bypassPolicy, NOW);
  assert.equal(result.satisfied, false);
  assert.ok(result.conflicts.some((c) => c.freezes));
}

/* =========================================================== state machine */

// 18. The seed's incapacity case walks the full valid path and lands where the
//     UI says it is.
{
  assert.ok(findTransition("evidence_pending", "quorum_pending"));
  assert.ok(findTransition("quorum_pending", "under_review"));
  assert.ok(findTransition("under_review", "approved_limited"));
}

// 19. No path skips review. evidence_pending cannot jump to approved_limited.
{
  const pending = withCase(incapacityCase, { state: "evidence_pending" });
  const decision = evaluateTransition(
    pending,
    "approved_limited",
    "reviewer",
    bypassPolicy,
    NOW,
  );
  assert.equal(decision.allowed, false);
  assert.equal(decision.rule, null);
  assert.ok(decision.explanation[0]?.includes("no route that skips review"));
}

// 20. Approving limited activation requires the reviewer class. A family member
//     cannot approve it however complete the case is.
{
  const review = withCase(incapacityCase, { state: "under_review" });
  const byReviewer = evaluateTransition(
    review,
    "approved_limited",
    "reviewer",
    bypassPolicy,
    NOW,
  );
  assert.equal(byReviewer.allowed, true);

  const byReporter = evaluateTransition(
    review,
    "approved_limited",
    "reporter",
    bypassPolicy,
    NOW,
  );
  assert.equal(byReporter.allowed, false);
  assert.ok(byReporter.explanation[0]?.includes("limited to"));
}

// 21. Step-up authentication expires. A reviewer who authenticated two days ago
//     must do it again before approving.
{
  const stale = withCase(incapacityCase, {
    state: "under_review",
    reviewerStepUpAt: "2026-08-01T08:00:00-07:00",
  });
  const decision = evaluateTransition(
    stale,
    "approved_limited",
    "reviewer",
    bypassPolicy,
    NOW,
  );
  assert.equal(decision.allowed, false);
  assert.ok(decision.unmet.includes("step_up_authentication"));
}

// 22. An open dispute freezes escalation.
{
  const disputed = withCase(incapacityCase, {
    state: "under_review",
    disputes: [
      {
        id: "dsp_1",
        openedAt: "2026-08-02T00:00:00-07:00",
        openedByName: "Teresa Ruiz",
        summary: "A second agent has been named under a later instrument.",
        category: "competing_representatives",
        resolvedAt: null,
        resolution: null,
      },
    ],
  });
  const decision = evaluateTransition(
    disputed,
    "approved_limited",
    "reviewer",
    bypassPolicy,
    NOW,
  );
  assert.equal(decision.allowed, false);
  assert.ok(decision.unmet.includes("no_active_dispute"));
  assert.equal(
    nextAction(disputed, bypassPolicy, NOW).label,
    "Resolve the dispute",
  );
}

// 23. A transition into preparation needs an objective with an end date.
//     Preparation periods are never open-ended.
{
  const noObjective = withCase(incapacityCase, { objective: null });
  const decision = evaluateTransition(
    noObjective,
    "transition_preparation",
    "legal_representative",
    bypassPolicy,
    NOW,
  );
  assert.equal(decision.allowed, false);
  assert.ok(decision.unmet.includes("transition_objective_set"));

  const withObjective = withCase(incapacityCase, {
    objective: plannedTransferCase.objective,
  });
  assert.equal(
    evaluateTransition(
      withObjective,
      "transition_preparation",
      "legal_representative",
      bypassPolicy,
      NOW,
    ).allowed,
    true,
  );
}

// 24. ready_for_execution requires every outside authorization. Orion being
//     finished is not the same as the world being finished.
{
  const waiting = withCase(plannedTransferCase, {
    state: "external_authorization_pending",
  });
  const blocked = evaluateTransition(
    waiting,
    "ready_for_execution",
    "legal_representative",
    bypassPolicy,
    NOW,
  );
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.unmet.includes("external_authorizations_complete"));

  const cleared = withCase(waiting, {
    externalAuthorizations: waiting.externalAuthorizations.map((a) => ({
      ...a,
      status: "granted" as const,
    })),
  });
  assert.equal(
    evaluateTransition(
      cleared,
      "ready_for_execution",
      "legal_representative",
      bypassPolicy,
      NOW,
    ).allowed,
    true,
  );
}

// 25. A duplicate transition request is applied exactly once.
{
  const review = withCase(incapacityCase, { state: "under_review" });
  const request = {
    to: "approved_limited" as const,
    actor: "reviewer" as const,
    actorName: "Nora Kim",
    reason: "Evidence and confirmations complete.",
    requestId: "req_dup_1",
  };
  const first = applyTransition(review, request, bypassPolicy, NOW);
  assert.equal(first.applied, true);
  assert.equal(first.case.state, "approved_limited");

  const replay = applyTransition(first.case, request, bypassPolicy, NOW);
  assert.equal(replay.duplicate, true);
  assert.equal(replay.applied, false);
  assert.equal(replay.case.audit.length, first.case.audit.length);
}

// 26. A refused transition is still audited. Attempts matter when the threat
//     model is insider escalation.
{
  const pending = withCase(incapacityCase, { state: "quorum_pending" });
  const outcome = applyTransition(
    pending,
    {
      to: "approved_limited",
      actor: "reviewer",
      actorName: "Someone",
      reason: "Trying to skip ahead.",
      requestId: "req_refused_1",
    },
    bypassPolicy,
    NOW,
  );
  assert.equal(outcome.applied, false);
  assert.equal(outcome.case.state, "quorum_pending");
  assert.ok(outcome.case.audit[0]?.event.startsWith("Refused"));
}

// 27. The owner's revocation outranks the confirmations.
{
  const active = withCase(incapacityCase, { state: "approved_limited" });
  const decision = evaluateTransition(
    active,
    "revoked",
    "owner",
    bypassPolicy,
    NOW,
  );
  assert.equal(decision.allowed, true);
  // Not available to the operator who benefits from the case continuing.
  assert.equal(
    evaluateTransition(active, "revoked", "reporter", bypassPolicy, NOW)
      .allowed,
    false,
  );
}

// 28. A terminal state cannot be walked back into an active one.
{
  const revoked = withCase(incapacityCase, { state: "revoked" });
  assert.equal(
    evaluateTransition(
      revoked,
      "approved_limited",
      "reviewer",
      bypassPolicy,
      NOW,
    ).allowed,
    false,
  );
  assert.equal(
    evaluateTransition(revoked, "archived", "reviewer", bypassPolicy, NOW)
      .allowed,
    true,
  );
}

/* ============================================================ capabilities */

// 29. Least privilege: the operator gets the day-to-day, and nothing that would
//     touch ownership, banking or licensing.
{
  const resolved = resolveCapabilities(incapacityCase, bypassPolicy, NOW);
  const enabled = resolved.filter((r) => r.status === "enabled_in_orion");
  assert.ok(enabled.some((r) => r.capability === "schedule_staff"));
  assert.ok(enabled.some((r) => r.capability === "approve_refunds"));
  assert.equal(
    enabled.some((r) => r.capability === "change_legal_ownership"),
    false,
  );

  // Every prohibited capability is rendered, so the boundary is visible.
  for (const capability of bypassPolicy.prohibitedCapabilities) {
    const entry = resolved.find((r) => r.capability === capability)!;
    assert.ok(entry, `${capability} must appear in the resolution`);
    assert.ok(["prohibited", "executed_externally"].includes(entry.status));
  }
}

// 30. A capability with an unmet external dependency is pending, not enabled —
//     the payroll case the whole product turns on.
{
  const resolved = resolveCapabilities(incapacityCase, bypassPolicy, NOW);
  const payroll = resolved.find(
    (r) => r.capability === "submit_payroll_for_approval",
  )!;
  assert.equal(payroll.status, "pending_external_authorization");
  assert.ok(payroll.consequence.includes("Meridian Payroll"));

  // Preparing payroll has no external dependency, so it is genuinely open.
  assert.equal(
    resolved.find((r) => r.capability === "prepare_payroll")!.status,
    "enabled_in_orion",
  );
}

// 31. A grant the owner never pre-authorized is refused even when everything
//     else about the case is valid.
{
  const overreach = withCase(incapacityCase, {
    grants: [
      ...incapacityCase.grants,
      {
        capability: "add_bank_signatory" as const,
        assigneeName: "Marisol Vega",
        limit: null,
        sourceOfAuthority: "requested by the operator",
        activeIn: ["approved_limited" as const],
        startsAt: null,
        expiresAt: null,
        externalDependency: null,
      },
    ],
  });
  const resolved = resolveCapabilities(overreach, bypassPolicy, NOW);
  assert.equal(
    resolved.find((r) => r.capability === "add_bank_signatory")!.status,
    "prohibited",
  );
  const review = withCase(overreach, { state: "under_review" });
  const decision = evaluateTransition(
    review,
    "approved_limited",
    "reviewer",
    bypassPolicy,
    NOW,
  );
  assert.equal(decision.allowed, false);
  assert.ok(decision.unmet.includes("capabilities_pre_authorized"));
}

// 32. Activation expires automatically. Stale evidence never runs the business
//     forever.
{
  const after = new Date("2026-08-28T09:00:00-07:00");
  assert.equal(evaluateExpiration(incapacityCase, after).expired, true);
  const resolved = resolveCapabilities(incapacityCase, bypassPolicy, after);
  assert.equal(
    resolved.some((r) => r.status === "enabled_in_orion"),
    false,
  );
}

// 33. Capabilities scoped to later states are staged, not live.
{
  const resolved = resolveCapabilities(plannedTransferCase, bypassPolicy, NOW);
  assert.equal(
    resolved.find((r) => r.capability === "prepare_data_room")!.status,
    "enabled_in_orion",
  );
  // The same grant on the incapacity case is not in the grant list at all,
  // because that case has no transition objective.
  assert.equal(
    resolveCapabilities(incapacityCase, bypassPolicy, NOW).some(
      (r) => r.capability === "prepare_data_room",
    ),
    false,
  );
}

/* ============================================================= restoration */

// 34. Restoration needs verified evidence and a named reviewer, and it stages
//     the withdrawal rather than cutting access instantly.
{
  const noEvidence = withCase(incapacityCase, {
    restoration: {
      id: "rst_1",
      claimedAt: "2026-08-03T08:00:00-07:00",
      evidenceIds: [],
      reviewerName: null,
      reviewedAt: null,
      pendingWithdrawals: [],
      unresolvedActions: [],
      handbackCompletedAt: null,
    },
  });
  const unsupported = evaluateRestoration(noEvidence, bypassPolicy, NOW);
  assert.equal(unsupported.supported, false);
  assert.equal(unsupported.missing.length, 2);

  const restored = withCase(incapacityCase, {
    evidence: [
      ...incapacityCase.evidence,
      {
        id: "ev_restore",
        caseId: incapacityCase.id,
        type: "medical_attestation" as const,
        status: "verified" as const,
        issuerName: "Dr. Anne Whitcomb",
        issuerClass: "licensed_physician" as const,
        issuedAt: "2026-08-02",
        verificationMethod: "Mock verification.",
        minimumNecessarySummary:
          "Able to manage business affairs as of 2 August 2026. No diagnosis recorded.",
        mock: true,
      },
    ],
    restoration: {
      id: "rst_2",
      claimedAt: "2026-08-02T18:00:00-07:00",
      evidenceIds: ["ev_restore"],
      reviewerName: "Amanda Cole",
      reviewedAt: "2026-08-03T08:00:00-07:00",
      pendingWithdrawals: [],
      unresolvedActions: [
        "Vendor price change agreed with Bellwether Roasters",
      ],
      handbackCompletedAt: null,
    },
  });
  const supported = evaluateRestoration(restored, bypassPolicy, NOW);
  assert.equal(supported.supported, true);
  assert.ok(
    supported.withdrawals.length > 0,
    "active access must be listed for withdrawal",
  );
  assert.equal(supported.unresolvedActions.length, 1);
  // 48-hour handback window from the review.
  assert.equal(supported.handbackEndsAt?.slice(0, 10), "2026-08-05");

  assert.equal(
    evaluateTransition(
      restored,
      "owner_restored",
      "restoration_reviewer",
      bypassPolicy,
      NOW,
    ).allowed,
    true,
  );
}

/* ================================================================ purity */

// 35. The evaluators never mutate. Running everything twice over the seed
//     leaves it byte-identical.
{
  const before = JSON.stringify(incapacityCase);
  evaluateEvent(incapacityCase, bypassPolicy, NOW);
  evaluateQuorum(incapacityCase, bypassPolicy, NOW);
  resolveCapabilities(incapacityCase, bypassPolicy, NOW);
  evaluateRestoration(incapacityCase, bypassPolicy, NOW);
  nextAction(incapacityCase, bypassPolicy, NOW);
  assert.equal(JSON.stringify(incapacityCase), before);
}

console.log("bypass ok");
