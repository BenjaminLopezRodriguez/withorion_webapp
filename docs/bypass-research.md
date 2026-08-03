# Bypass research

Research input for **Orion Bypass** — the controlled continuity-escalation workflow
for owner death, medical incapacity, and deliberate sale or ownership transfer.

Researched August 2026 against primary and authoritative sources. Everything below
is engineering input, **not legal advice**, and nothing here has been reviewed by
counsel. The purpose of the document is to establish where Orion's authority ends
so the product cannot be built past that line.

## The governing finding

Every source consulted points at the same boundary, from a different direction:

> Authority to act for a person or an entity comes from **applicable law or a valid
> legal instrument**. It does not come from relationship, from consensus, from
> possession of a document, or from a software permission.

Orion can verify that an event probably occurred, gather attestations, identify
which documents govern, open pre-authorized Orion access, and prepare a transition.
It cannot manufacture the authority itself. Every design decision downstream of this
document follows from that sentence.

---

## 1. Medical confirmation and privacy

### 1.1 Personal representatives (HIPAA)

Under 45 CFR 164.502(g), a covered entity must treat an individual's **personal
representative** as the individual for uses and disclosures of protected health
information. HHS is explicit about who that is:

- **For a living individual:** a person authorized *under state or other applicable
  law* to act on the individual's behalf in making health care decisions.
- **For a deceased individual:** an *executor, administrator, or other person with
  authority under state or other law* to act on behalf of the decedent or the
  decedent's estate. That authority does **not** have to include health-care
  decision-making.

Two consequences for Bypass:

1. **A spouse, adult child, business partner, or best friend is not automatically a
   personal representative.** HHS addresses family access separately: where the
   individual is incapacitated, a provider may share information with a family member
   if the provider determines, *in professional judgment*, that it is in the
   individual's best interest. That is a provider's discretionary disclosure, not a
   grant of representative authority, and Orion must never render it as one.
2. A **non-health-care power of attorney does not by itself make someone a personal
   representative** for PHI. HHS answers this directly: the instrument must confer
   authority relevant to the representation being claimed.

The 50-year post-death protection period means "he died, so the record is open" is
false. PHI remains protected; the personal representative exercises the rights.

### 1.2 What Orion may ask for — minimum necessary

Orion is not a covered entity in this prototype and must not become an accidental
custodian of PHI. The design consequence is that Bypass requests the **smallest
event assertion that supports the decision**, and nothing else:

| Orion accepts | Orion must never request or store |
|---|---|
| Event classification (deceased / temporarily unable / indefinitely unable / capacity restored) | Diagnosis, ICD codes, prognosis |
| Verifier identity, professional status, license jurisdiction | Treatment notes, medication lists |
| Effective date, expected review date | Hospital, unit, admission records |
| "Can this person currently manage business affairs?" (yes/no) | Imaging, labs, any clinical record |
| Signature and verification metadata | Free-text clinical narrative |

The attestation is a **capacity statement about business affairs**, which is the only
fact the continuity decision actually turns on. This is what the implementation
enforces through `BypassEvidence.minimumNecessarySummary` — a short, structured,
diagnosis-free string is the only medical text the UI can render.

### 1.3 Durable powers of attorney

The Uniform Power of Attorney Act (UPOAA, 2006) is the reference frame; adoption and
amendment vary by state.

- Authority under a POA becomes effective **when the power is executed**, unless the
  principal specified a future date, event, or contingency ("springing").
- For springing powers, **§109 lets the principal designate who determines that the
  triggering contingency has occurred.**
- If no one is designated, or the designee is unable or unwilling: incapacity based on
  **impairment** may be verified by a *physician or licensed psychologist*; incapacity
  based on **unavailability** (missing, detained, unable to return to the US) may be
  verified by an *attorney, judge, or government official*.

This is the single most useful finding for the quorum model. It establishes that:

- the determiner of incapacity is a **role defined by the instrument**, not a family
  vote;
- **impairment and unavailability are different events with different verifier
  classes** — a lawyer can attest that someone is unreachable, a physician attests to
  impairment;
- a health-care POA and a financial/business POA are distinct instruments and a person
  may hold one without the other.

Orion therefore stores the **instrument** as a first-class object and derives
acceptable verifier classes from it, rather than hard-coding "a doctor must sign".

### 1.4 Guardianship and conservatorship

The Uniform Guardianship, Conservatorship, and Other Protective Arrangements Act
(UGCOPAA, 2017) restructured this area around **least restriction**:

- **Guardianship** concerns the person; **conservatorship** concerns property and
  financial affairs. A business continuity question is usually a conservatorship
  question, not a guardianship one.
- Article 5 authorizes courts to order **protective arrangements** as a less
  restrictive alternative to full guardianship or conservatorship.
- The act formalizes **supported decision making** — an individual assisted by people
  of their own choosing — as a recognized arrangement.
- Courts are directed to impose the **least restrictive order** adequate to protect
  the individual, and to monitor and adapt it as capability changes.

Design consequence: Bypass must not present "the owner is incapacitated" as a binary
that strips the owner of standing. A conservatorship may be limited; supported
decision making may mean the owner still decides with help. The UI language is
"**temporarily unable to manage business affairs**", scoped and dated, with a review
date — never "incapacitated" as a permanent status label on a person.

### 1.5 Death records

Certified death records are issued by the **state or local vital-statistics office
where the death occurred** (CDC/NCHS *Where to Write for Vital Records*). Eligibility
is restricted: only people with a **defined relationship to the decedent or a legal
interest in the record** may obtain a certified copy, and the eligible-requester list
is set state by state.

Practical timing matters more than the rule: a certified copy commonly takes days to
weeks. A continuity system that requires one before doing *anything* is useless in the
first week, which is exactly the week the business needs covering. Hence the
`evidence_pending` state with narrowly scoped emergency capabilities.

---

## 2. Entity and ownership structure

What happens on death or incapacity is determined first by **entity type**, then by
the entity's **governing documents**, then by state default rules. Orion must treat
jurisdiction and entity type as inputs, never assumptions.

### 2.1 By entity type

| Entity | On owner death | On owner incapacity | Notes |
|---|---|---|---|
| **Sole proprietorship** | The business has no separate existence. Assets pass through the estate; the business as a going concern generally stops being *that* business. | Nobody has inherent authority; a financial POA or conservatorship is required. | Highest-risk structure. Licenses, contracts, and the EIN are tied to the individual. |
| **Single-member LLC** | Operating agreement controls; many are silent. State default may admit the estate as a transferee of the economic interest without management rights. | Operating agreement or POA; otherwise a conservator. | The most common gap Orion will encounter: an SMLLC with a template agreement that never mentions incapacity. |
| **Member-managed LLC** | Under RULLCA §601 death causes **dissociation**. The successor takes a **transferable interest** — economics — not membership or management rights. | Remaining members typically continue managing. | RULLCA §504 addresses the power of a deceased member's personal representative. |
| **Manager-managed LLC** | Manager continues; the deceased member's interest passes as above. | Manager continues. | The most continuity-friendly LLC form. |
| **Partnership** | Partnership agreement and buy-sell terms control; default rules may force dissolution or buyout. | Agreement controls; partners often hold interim authority. | Co-owner is a governance actor, not a mere confirmer. |
| **S corporation** | Shares pass by will/trust. **Eligible-shareholder rules matter** — a transfer to an ineligible holder can terminate the S election. | Board and officers continue; shareholder incapacity ≠ corporate paralysis unless the shareholder is also the sole director/officer. | Board resolutions are the operative instrument. |
| **C corporation** | Shares pass by estate; board continues. | Board and officers continue. | Cleanest separation of ownership from operations. |
| **Trust-owned** | Successor trustee takes over per the trust instrument — often **without probate**, which makes this the fastest path. | Successor trustee provisions frequently include an incapacity trigger with named certifiers. | The best-prepared case Orion will see. |
| **Estate-operated** | Executor/administrator operates under **court-supervised authority**, often with limits on major transactions. | n/a | Authority is evidenced by letters testamentary / letters of administration. |

### 2.2 Governing documents to identify

Bypass's first substantive job in any case is to establish **which documents govern**:

- operating agreement (LLC) — incapacity clause, successor manager, transfer
  restrictions
- bylaws and board resolutions (corp)
- shareholder agreement
- **buy-sell agreement** — trigger events, valuation method, funding (often life
  insurance), mandatory vs optional purchase
- trust instrument — successor trustee, incapacity certification procedure
- will — executor nomination (nomination is not appointment; the court appoints)
- durable financial POA
- partnership agreement
- any court order

### 2.3 Tax and registration

IRS *When to get a new EIN* is directly on point and frequently surprises owners:

- You **need a new EIN** when you "represent an estate that operates a business after
  the owner's death"; when a trust is created with estate funds rather than continuing
  the estate; when a sole proprietorship incorporates or takes on a partner; when an
  LLC is terminated and a corporation or partnership is formed; and on a change of tax
  election to corporation or S corporation.
- You **do not need a new EIN** merely to change name, address, or responsible party,
  and a person who *inherits* a business and operates it as a sole proprietorship uses
  their own EIN rather than the decedent's.

So payroll continuity after a sole-proprietor death is not a matter of "keeping the
account open" — it can require a new EIN, new payroll registration, and new state
withholding accounts. Orion should show this as a **blocker with a lead time**, not a
checkbox.

### 2.4 Licenses and permits

Licenses are the most commonly underestimated blocker. California ABC is a clear
worked example of the general rule:

- A person-to-person transfer requires an application **signed by both the current
  licensee and the transferee**, and the department "proceeds as it would on a new
  application" and **may deny** the transfer if the transferee is not qualified.
- Even where the licensed entity name is unchanged, a change in control/ownership must
  be **reported within ten days**, and may require either an update or a full transfer
  application.
- General local business licenses are typically **non-transferable** outright: new
  owner, new license.

The design rule: a license is never "transferred by Orion". It appears as an external
authorization with an owner, a lead time, and a status — and it may fail on the
successor's own qualification, independently of everything else in the case.

### 2.5 External counterparties

Each of these has its own authorization process, its own evidence requirements, and
its own clock. None of them accept an Orion permission as authority:

bank signatories · payroll provider · merchant processor · landlord (consent to assign
is usually an explicit lease clause) · insurers (including key-person and buy-sell
funding) · lenders (change-of-control default clauses) · major vendors · utilities ·
state tax and withholding accounts · licensing boards.

---

## 3. Sale and transfer preparation

SBA's *Close or sell your business* guidance frames the owner-side workflow:

- **Create an exit strategy in advance** and get qualified advice — attorney, business
  valuation expert, accountant, banker, and the IRS all appear in SBA's list.
- **Any form of co-ownership requires the co-owners to agree**, following the articles
  of organization and any written agreement. A sole proprietor can decide alone.
- **Failure to legally dissolve** an LLC or corporation in every state where it is
  registered leaves continuing tax and filing obligations.
- **Family transfers carry estate and gift tax consequences**; a transfer of property
  is generally a taxable event.
- **Liquidation is a distinct strategy** with its own sequencing — do not terminate the
  lease, sell key equipment, or cut utilities before the plan is settled.

Preparation workstreams Orion can genuinely coordinate:

- **Data room** — financials (3 years + interim), tax returns, contracts, leases,
  licenses, employee roster and agreements, IP, insurance, litigation, customer and
  vendor concentration.
- **Valuation inputs** — normalized earnings, owner add-backs, customer concentration,
  the *owner-dependence discount* (Orion's own continuity record is direct evidence
  here), and lease/license transferability.
- **Deal structure** — asset sale vs equity sale changes tax treatment, liability
  transfer, license handling, and whether employees are terminated and rehired.
- **LOI → diligence → closing conditions** as a tracked checklist with owners and dates.
- **Approvals** — member/shareholder consent, lender consent, landlord consent,
  franchisor consent, license transfer.

What Orion must not do: opine on fairness of price, produce a valuation as a
conclusion, draft or execute agreements, or make tax determinations.

---

## 4. Security and fraud

Bypass is a permission-escalation path that activates precisely when the strongest
authorizer is absent. It is the highest-value attack surface in the product.

### 4.1 Elder financial exploitation is the base rate

CFPB and the 2024 *Interagency Statement on Elder Financial Exploitation* describe the
threat accurately for this design:

- The Older Americans Act definition covers acts by "a caregiver **or fiduciary**"
  that use an elder's resources for the actor's benefit. **The trusted person is the
  typical attacker.**
- FinCEN's framing of "elder theft" is theft **by a trusted person**.
- Red flags are **behavioral as well as transactional**: an older person appearing
  submissive to or fearful of a caregiver; a new person accompanying and speaking for
  the individual; sudden changes to beneficiaries or agents; isolation from prior
  advisors.

FINRA Rule 2165 supplies the control pattern worth copying: a **temporary hold** on a
disbursement when exploitation is suspected, with defined durations and mandatory
internal review. Bypass's `disputed` state is the same idea — freeze escalation, do
not accuse, escalate to a human reviewer.

Design consequences:

- A quorum of people who all inherit is **not** a control — it is the attack.
- **Independence must be structural**, evaluated by interest and beneficiary status,
  not by counting heads.
- Conflict disclosure must be mandatory and visible, and a confirmer who is also the
  proposed buyer or successor is a conflict by definition, not by self-report.
- The owner's own revocation, while capacity is intact, outranks everything.

### 4.2 Attack scenarios to design against

Forged death certificate · falsified or purchased medical attestation · coerced
attestation from a real physician · coerced confirmation from a genuinely trusted
contact · collusion among relatives who share an inheritance · account takeover of a
confirmer · SIM-swap on the notification channel · premature activation during a
recoverable illness · competing executors under different wills · agent under an old
POA racing an agent under a newer one · insider (the interim operator) enlarging their
own scope · replay of a valid confirmation after revocation · social-engineering
Orion support into an override.

### 4.3 Authentication baseline

NIST SP 800-63B-4 supplies the concrete requirements Bypass should be measured
against:

- **AAL3 requires a phishing-resistant authenticator with a non-exportable
  authentication key.** Syncable passkeys, SMS OTP, and TOTP do not meet AAL3.
- **Reauthentication at AAL3 uses the same requirements as initial authentication**,
  with an overall reauthentication timeout of **no more than 12 hours** — session
  timeouts exist to defend the unattended-but-logged-in device, which is exactly the
  device an incapacitated owner leaves behind.

Owner-initiated planned transfer and reviewer approval of activation are the two
actions that warrant AAL3-class step-up.

---

## 5. Separation of concerns

| What Orion can safely coordinate | What requires a legal document | What requires an external counterparty | What requires a licensed professional | What is jurisdiction-specific |
|---|---|---|---|---|
| Scheduling, vendor contact, procedures, staffing | Successor manager authority | Bank signatory changes | Capacity attestation | Who may obtain a death record |
| Refunds under a pre-set ceiling | Executor / administrator appointment | Payroll provider authorization | Legal conclusions about authority | Guardianship / conservatorship procedure |
| Preparing payroll for authorized approval | Trustee succession | Landlord consent to assignment | Valuation opinions | LLC default rules on death |
| Document organization and data room | Ownership transfer | Merchant processor changes | Tax determinations | License transferability |
| Diligence tracking, approvals, tasks | Equity issuance | Insurer notification and claims | Fiduciary advice | Notarization and witnessing |
| Notification and audit | Court filings | Licensing boards | Physician determination of impairment | Probate thresholds and timelines |

**Nothing in the middle three columns may be represented in Orion as complete because
Orion recorded it.** Orion records *evidence that an external step occurred*; it never
performs the step.

---

## 6. Jurisdiction warning

The uniform acts cited (UPOAA, UGCOPAA, RULLCA) are **models**. States adopt them
partially, amend them, or do not adopt them at all. California ABC is used above as an
illustrative example of licensing behavior, **not** as a universal rule.

`BypassPolicy` therefore carries `jurisdiction` and `entityType` as required fields,
and every evaluator explanation names the policy version it applied. No rule in the
implementation is written as "the law says"; rules are written as "this policy, for
this jurisdiction and entity type, requires".

---

## Sources

- [HHS — Personal Representatives (HIPAA guidance)](https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/personal-representatives/index.html)
- [HHS — Health Information of Deceased Individuals](https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/health-information-of-deceased-individuals/index.html)
- [HHS FAQ 2069 — When can a family member access an individual's PHI?](https://www.hhs.gov/hipaa/for-professionals/faq/2069/under-hipaa-when-can-a-family-member/index.html)
- [HHS FAQ 224 — Personal representatives and non-health-care powers of attorney](https://www.hhs.gov/hipaa/for-professionals/faq/224/may-personal-rep-access-health-information-based-on-non-healthcare-attorney/index.html)
- [Uniform Law Commission — Uniform Power of Attorney Act](https://www.uniformlaws.org/committees/community-home?CommunityKey=b1975254-8370-4a7c-947f-e5af0d6cb07c)
- [Cornell LII — Springing durable power of attorney](https://www.law.cornell.edu/wex/springing_durable_power_of_attorney)
- [Uniform Law Commission — Guardianship, Conservatorship, and Other Protective Arrangements Act](https://www.uniformlaws.org/committees/community-home?CommunityKey=2eba8654-8871-4905-ad38-aabbd573911c)
- [Uniform Law Commission — Revised Uniform Limited Liability Company Act](https://www.uniformlaws.org/committees/community-home?CommunityKey=bbea059c-6853-4f45-b69b-7ca2e49cf740)
- [CDC/NCHS — Where to Write for Vital Records](https://www.cdc.gov/nchs/w2w/guidelines.htm)
- [IRS — When to get a new EIN](https://www.irs.gov/businesses/small-businesses-self-employed/when-to-get-a-new-ein)
- [IRS — Publication 1635, Understanding Your EIN](https://www.irs.gov/pub/irs-pdf/p1635.pdf)
- [SBA — Close or sell your business](https://www.sba.gov/business-guide/manage-your-business/close-or-sell-your-business)
- [SBA — 7 Tax Strategies to Consider When Selling a Business](https://www.sba.gov/blog/7-tax-strategies-consider-when-selling-business)
- [CFPB — Interagency Statement on Elder Financial Exploitation (2024)](https://files.consumerfinance.gov/f/documents/cfpb_interagency-statement-on-elder-financial-exploitation_2024-12.pdf)
- [CFPB — Trusted contacts for financial institutions](https://files.consumerfinance.gov/f/documents/cfpb_trusted-contacts-fis_2021-11.pdf)
- [FINRA Rule 2165 — Financial Exploitation of Specified Adults](https://www.finra.org/rules-guidance/rulebooks/finra-rules/2165)
- [NIST SP 800-63B-4 — Digital Identity Guidelines: Authentication](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [California ABC — Transfer or change a license](https://www.abc.ca.gov/licensing/transfer-or-change-a-license/)
</content>
