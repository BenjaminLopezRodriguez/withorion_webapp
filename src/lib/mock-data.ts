/**
 * Centralized mock-data layer. Every page reads from here so a real tRPC/Drizzle
 * backend can replace it behind the same shapes (src/lib/types.ts).
 */
import type {
  ActivityEvent,
  AuditEvent,
  Business,
  BusinessMember,
  ChecklistItem,
  ContinuityPlan,
  ContinuityRule,
  ContinuityScenario,
  CoverageSlot,
  DrillResult,
  EmergencyContact,
  OperationalAlert,
  OperationalMetric,
  PartnerAssignment,
  PartnerConnection,
  PartnerProfile,
  ReadinessBreakdown,
  Subscription,
  UpcomingItem,
  User,
} from "@/lib/types";

export const currentUser: User = {
  id: "usr_owner",
  name: "Dana Ruiz",
  email: "dana@northstarcoffee.com",
  avatarUrl: null,
  role: "owner",
};

export const business: Business = {
  id: "biz_northstar",
  name: "Northstar Coffee",
  type: "Independent coffee shop",
  location: "Pasadena, California",
  ownerId: "usr_owner",
  operatingHours: "Mon–Sun · 6:00 AM – 7:00 PM",
  employeeCount: 12,
  annualRevenueRange: "$750K – $1M",
};

/** Business switcher options — second entry is aspirational/second location. */
export const businesses: Business[] = [
  business,
  {
    id: "biz_northstar_east",
    name: "Northstar East",
    type: "Coffee shop · kiosk",
    location: "Altadena, California",
    ownerId: "usr_owner",
    operatingHours: "Mon–Fri · 6:30 AM – 3:00 PM",
    employeeCount: 4,
    annualRevenueRange: "$150K – $300K",
  },
];

export const members: BusinessMember[] = [
  {
    id: "mem_1",
    businessId: business.id,
    userId: "usr_owner",
    name: "Dana Ruiz",
    title: "Owner",
    role: "owner",
    onShift: true,
    operatorTrack: null,
  },
  {
    id: "mem_2",
    businessId: business.id,
    userId: "usr_marisol",
    name: "Marisol Vega",
    title: "General manager",
    role: "manager",
    onShift: true,
    operatorTrack: {
      stage: "worked_together",
      supervisedShifts: 96,
      ownerAbsenceShifts: 11,
      trainingComplete: [
        "Opening & closing",
        "Inventory ordering",
        "Cash handling",
      ],
      gaps: ["Payroll run", "Vendor contract negotiation"],
      nextMilestone: "Run one payroll cycle with Dana observing",
    },
  },
  {
    id: "mem_3",
    businessId: business.id,
    userId: "usr_theo",
    name: "Theo Blake",
    title: "Shift lead",
    role: "manager",
    onShift: true,
    operatorTrack: {
      stage: "connected",
      supervisedShifts: 41,
      ownerAbsenceShifts: 3,
      trainingComplete: ["Opening & closing", "Customer recovery"],
      gaps: ["Inventory ordering", "Cash reconciliation", "Payroll run"],
      nextMilestone: "Complete four supervised weekend closes",
    },
  },
  {
    id: "mem_4",
    businessId: business.id,
    userId: "usr_priya",
    name: "Priya Nandi",
    title: "Barista",
    role: "staff",
    onShift: true,
    operatorTrack: null,
  },
  {
    id: "mem_5",
    businessId: business.id,
    userId: "usr_owen",
    name: "Owen Hart",
    title: "Barista",
    role: "staff",
    onShift: false,
    operatorTrack: null,
  },
];

/**
 * Today's staffing, in shift order. Drives the coverage module that answers
 * "what happens if I disappear right now" on the Operations page (§60).
 */
export const coverageToday: CoverageSlot[] = [
  {
    id: "cov_open",
    label: "Open",
    window: "6:00 AM – 11:00 AM",
    assignee: "Theo Blake",
    role: "Shift lead",
    ownerDependent: false,
    backup: "Marisol Vega",
  },
  {
    id: "cov_mid",
    label: "Mid",
    window: "11:00 AM – 4:00 PM",
    assignee: "Marisol Vega",
    role: "General manager",
    ownerDependent: false,
    backup: "Theo Blake",
  },
  {
    id: "cov_close",
    label: "Close",
    window: "4:00 PM – 7:00 PM",
    assignee: "Marisol Vega",
    role: "General manager",
    ownerDependent: true,
    backup: null,
  },
];

/**
 * Three genuine operating numbers. Readiness and open-issue counts were removed
 * — both duplicated modules that already own those figures elsewhere on the
 * page, and neither carried an action (ruleset §29, §63).
 */
export const metrics: OperationalMetric[] = [
  {
    id: "revenue_today",
    label: "Revenue today",
    value: "$3,420",
    delta: "+8.2%",
    trend: "up",
    hint: "vs. same weekday average",
  },
  {
    id: "active_staff",
    label: "Active staff",
    value: "7 of 12",
    delta: null,
    trend: "flat",
    hint: "4 on shift now, 3 opening tomorrow",
  },
  {
    id: "open_tasks",
    label: "Open tasks",
    value: "9",
    delta: "-3",
    trend: "down",
    hint: "2 overdue, 7 scheduled today",
  },
];

export const readinessScore = 82;

export const readinessBreakdown: ReadinessBreakdown[] = [
  {
    key: "documentation",
    label: "Documentation",
    score: 88,
    note: "Opening and closing documented; payroll partially covered",
    nextStep: "Document the payroll run end to end",
    lift: 3,
  },
  {
    key: "staffing",
    label: "Staffing coverage",
    score: 74,
    note: "No backup closer assigned on weekends",
    nextStep: "Assign a backup closer for Saturdays",
    lift: 7,
  },
  {
    key: "financial",
    label: "Financial access",
    score: 91,
    note: "Dual approval configured for expenses over $2,500",
  },
  {
    key: "operator",
    label: "Operator availability",
    score: 80,
    note: "Primary partner available within 24 hours",
    nextStep: "Confirm a second operator as backup",
    lift: 4,
  },
  {
    key: "vendor",
    label: "Vendor continuity",
    score: 68,
    note: "Roaster contract expires in 38 days",
    nextStep: "Renew or line up an alternate roaster",
    lift: 5,
  },
];

export const alerts: OperationalAlert[] = [
  {
    id: "alert_closer",
    title: "No backup closer assigned",
    detail:
      "Weekend closing depends entirely on Marisol Vega. A single absence leaves the shop without a trained closer.",
    severity: "critical",
    category: "staffing",
    action: "Assign backup closer",
    consequence: "If Marisol calls out on a Saturday, the shop cannot close.",
    lift: 7,
    href: "/dashboard/partners",
  },
  {
    id: "alert_vendor",
    title: "Vendor contract expires soon",
    detail:
      "Sightglass roasting agreement ends in 38 days. No renewal or alternate supplier on record.",
    severity: "high",
    category: "vendor",
    action: "Review contract",
    consequence:
      "You could lose your coffee supply with no alternate lined up.",
    lift: 5,
    href: "/dashboard/continuity",
  },
  {
    id: "alert_payroll",
    title: "Payroll approval depends on one person",
    detail:
      "Only the owner can approve payroll runs. Continuity plans cannot execute payroll without added permissions.",
    severity: "high",
    category: "financial",
    action: "Add secondary approver",
    consequence: "Staff would not get paid on time while you are away.",
    lift: 4,
    href: "/dashboard/continuity",
  },
  {
    id: "alert_contacts",
    title: "Emergency contacts incomplete",
    detail:
      "Insurance contact and attorney phone number are missing from the continuity plan.",
    severity: "medium",
    category: "documentation",
    action: "Complete contacts",
    consequence: "Whoever steps in would not know who to call first.",
    lift: 2,
    href: "/dashboard/settings",
  },
];

export const activity: ActivityEvent[] = [
  {
    id: "act_1",
    title: "Opening checklist completed",
    detail: "Theo Blake completed all 14 opening items",
    at: "2026-08-02T06:12:00-07:00",
    kind: "checklist",
  },
  {
    id: "act_2",
    title: "Manager shift started",
    detail: "Marisol Vega clocked in for the mid shift",
    at: "2026-08-02T07:00:00-07:00",
    kind: "shift",
  },
  {
    id: "act_3",
    title: "Inventory threshold reached",
    detail: "Oat milk below par level — 6 cartons remaining",
    at: "2026-08-02T09:45:00-07:00",
    kind: "inventory",
  },
  {
    id: "act_4",
    title: "Supplier delivery delayed",
    detail: "Sightglass delivery pushed to Monday morning",
    at: "2026-08-02T10:20:00-07:00",
    kind: "vendor",
  },
  {
    id: "act_5",
    title: "Continuity rule updated",
    detail: "Spend limit for short absence raised to $5,000",
    at: "2026-08-02T11:05:00-07:00",
    kind: "continuity",
  },
  {
    id: "act_6",
    title: "Closing checklist assigned",
    detail: "Assigned to Priya Nandi for tonight",
    at: "2026-08-02T12:30:00-07:00",
    kind: "checklist",
  },
  {
    id: "act_7",
    title: "Backup operator confirmed availability",
    detail: "Marcus Okafor confirmed coverage for Aug 18–22",
    at: "2026-08-02T13:15:00-07:00",
    kind: "continuity",
  },
  {
    id: "act_8",
    title: "Espresso machine service logged",
    detail: "Quarterly maintenance completed by La Marzocco tech",
    at: "2026-08-02T14:40:00-07:00",
    kind: "vendor",
  },
];

export const upcoming: UpcomingItem[] = [
  {
    id: "up_1",
    label: "Owner travel",
    detail: "Dana Ruiz out of state — continuity plan not activated",
    window: "Aug 18 – Aug 22",
    at: "2026-08-18",
    kind: "absence",
  },
  {
    id: "up_2",
    label: "Rose Bowl event weekend",
    detail: "Expect 2.4× normal morning volume",
    window: "Aug 9 – Aug 10",
    at: "2026-08-09",
    kind: "busy",
  },
  {
    id: "up_3",
    label: "Weekend closing gap",
    detail: "No trained closer scheduled Saturday evening",
    window: "Aug 8",
    at: "2026-08-08",
    kind: "gap",
  },
  {
    id: "up_4",
    label: "Roaster contract renewal",
    detail: "Sightglass agreement requires 30-day notice",
    window: "Sep 9",
    at: "2026-09-09",
    kind: "vendor",
  },
];

export const partners: PartnerProfile[] = [
  {
    id: "ptr_marcus",
    name: "Marcus Okafor",
    currentRole: "Multi-unit general manager, Verve Coffee",
    yearsOperating: 11,
    industries: ["Coffee", "Quick service", "Retail"],
    availability: "Weekends and short-notice coverage",
    location: "Pasadena, CA",
    proximityMiles: 2,
    verifiedSkills: [
      "Opening & closing",
      "Payroll",
      "Vendor negotiation",
      "Inventory",
      "Staff scheduling",
    ],
    reputationScore: 96,
    reputationBasis:
      "14 assignments, 9 owner references, no unresolved incidents",
    businessesAssisted: 14,
    status: "available_this_week",
    bio: "Ran three cafés through a founder's six-month medical leave. Focused on keeping teams intact rather than cutting hours during coverage.",
    operatingHistory: [
      { org: "Verve Coffee", role: "Multi-unit GM", period: "2021 – present" },
      {
        org: "Bluebird Roasters",
        role: "Operations manager",
        period: "2017 – 2021",
      },
      { org: "Cafe Lumen", role: "Owner", period: "2014 – 2017" },
    ],
    references: [
      {
        name: "Ilana Petrov",
        role: "Owner, Bluebird Roasters",
        quote:
          "Marcus ran the shop for four months. Revenue held; nobody quit.",
      },
      {
        name: "Sam Ortiz",
        role: "District manager, Verve",
        quote: "The person I call when a store is in trouble.",
      },
    ],
    businessTypesSupported: [
      "Coffee shop",
      "Bakery",
      "Quick service restaurant",
    ],
    previousAssignments: [
      {
        business: "Bluebird Roasters",
        duration: "4 months",
        outcome: "Revenue flat, zero turnover",
      },
      {
        business: "Copper Kettle",
        duration: "3 weeks",
        outcome: "Covered owner surgery",
      },
    ],
    availabilityDays: buildAvailability([
      1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1,
    ]),
    mutualConnections: ["Marisol Vega", "Sightglass Coffee"],
    compatibilityScore: 94,
    compatibilityBasis:
      "Same city, coffee operations, weekend availability, and two mutual connections",
    compatibilityUnknowns:
      "Has not run your point-of-sale system or your payroll provider",
  },
  {
    id: "ptr_lena",
    name: "Lena Whitfield",
    currentRole: "Independent operator, former café owner",
    yearsOperating: 8,
    industries: ["Coffee", "Bakery"],
    availability: "Two days per week",
    location: "Altadena, CA",
    proximityMiles: 5,
    verifiedSkills: [
      "Opening & closing",
      "Inventory",
      "Food safety",
      "Training",
    ],
    reputationScore: 91,
    reputationBasis:
      "9 assignments, 4 owner references, no unresolved incidents",
    businessesAssisted: 9,
    status: "connected",
    bio: "Sold her own café in 2023 and now covers shifts for owners who need real time off. Prefers recurring relationships over one-off assignments.",
    operatingHistory: [
      { org: "Whitfield & Co.", role: "Owner", period: "2015 – 2023" },
      { org: "Hearth Bakery", role: "Operations lead", period: "2012 – 2015" },
    ],
    references: [
      {
        name: "Dev Raman",
        role: "Owner, Hearth Bakery",
        quote: "Left for two weeks. Came back to better systems than I had.",
      },
    ],
    businessTypesSupported: ["Coffee shop", "Bakery"],
    previousAssignments: [
      {
        business: "Hearth Bakery",
        duration: "2 weeks",
        outcome: "Owner sabbatical",
      },
      {
        business: "Northstar Coffee",
        duration: "4 shifts",
        outcome: "Holiday coverage",
      },
    ],
    availabilityDays: buildAvailability([
      0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1,
    ]),
    mutualConnections: ["Marcus Okafor"],
    compatibilityScore: 88,
    compatibilityBasis:
      "Five miles away, coffee and bakery experience, and has worked four shifts at Northstar",
    compatibilityUnknowns:
      "Available two days a week — cannot cover a full week alone",
  },
  {
    id: "ptr_amir",
    name: "Amir Haddad",
    currentRole: "Regional operations manager, Sunrise Hospitality",
    yearsOperating: 15,
    industries: ["Restaurant", "Coffee", "Hospitality"],
    availability: "Emergency coverage only",
    location: "Glendale, CA",
    proximityMiles: 9,
    verifiedSkills: [
      "Payroll",
      "Vendor negotiation",
      "P&L management",
      "Compliance",
      "Hiring",
    ],
    reputationScore: 93,
    reputationBasis: "21 assignments, 12 owner references, 1 resolved dispute",
    businessesAssisted: 21,
    status: "open_to_introductions",
    bio: "Fifteen years running multi-site operations. Takes emergency assignments where the owner is fully incapacitated and decisions cannot wait.",
    operatingHistory: [
      {
        org: "Sunrise Hospitality",
        role: "Regional ops manager",
        period: "2019 – present",
      },
      {
        org: "Marchetti Group",
        role: "GM, 4 locations",
        period: "2011 – 2019",
      },
    ],
    references: [
      {
        name: "Nora Kim",
        role: "Attorney, Kim & Associates",
        quote:
          "Handled an incapacity transition cleanly. Documentation was airtight.",
      },
    ],
    businessTypesSupported: ["Restaurant", "Coffee shop", "Hotel F&B"],
    previousAssignments: [
      {
        business: "Marchetti Group",
        duration: "7 months",
        outcome: "Succession transition",
      },
    ],
    availabilityDays: buildAvailability([
      0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0,
    ]),
    mutualConnections: ["Nora Kim", "Amanda Cole"],
    compatibilityScore: 79,
    compatibilityBasis:
      "Fifteen years of multi-site operations and emergency-transition experience",
    compatibilityUnknowns:
      "Nine miles away, emergency assignments only, no prior shift at Northstar",
  },
  {
    id: "ptr_soleil",
    name: "Soleil Ferrand",
    currentRole: "Shift lead, Cafe Mistral",
    yearsOperating: 4,
    industries: ["Coffee"],
    availability: "Evenings and weekends",
    location: "Pasadena, CA",
    proximityMiles: 1,
    verifiedSkills: ["Opening & closing", "Customer recovery", "Inventory"],
    reputationScore: 84,
    reputationBasis:
      "3 assignments, 2 owner references, no unresolved incidents",
    businessesAssisted: 3,
    status: "available_this_week",
    bio: "Building an operating reputation through short shifts. Strong closer, ideal for the weekend gap Northstar currently carries.",
    operatingHistory: [
      { org: "Cafe Mistral", role: "Shift lead", period: "2023 – present" },
      { org: "Ritual Coffee", role: "Barista", period: "2021 – 2023" },
    ],
    references: [
      {
        name: "Jonas Reed",
        role: "Owner, Cafe Mistral",
        quote: "I trust Soleil with close more than I trust myself at 9pm.",
      },
    ],
    businessTypesSupported: ["Coffee shop"],
    previousAssignments: [
      {
        business: "Cafe Mistral",
        duration: "Ongoing",
        outcome: "Weekend close coverage",
      },
    ],
    availabilityDays: buildAvailability([
      1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1,
    ]),
    mutualConnections: ["Priya Nandi"],
    compatibilityScore: 86,
    compatibilityBasis:
      "One mile away, strong closing record, and available on the weekend evenings you are short",
    compatibilityUnknowns:
      "Four years operating — has not run payroll or a vendor negotiation",
  },
  {
    id: "ptr_grace",
    name: "Grace Lindqvist",
    currentRole: "Fractional operator, Anchor Partners",
    yearsOperating: 19,
    industries: ["Retail", "Coffee", "Franchise"],
    availability: "Booked through October",
    location: "Los Angeles, CA",
    proximityMiles: 14,
    verifiedSkills: [
      "Succession planning",
      "P&L management",
      "Vendor negotiation",
      "Payroll",
      "Ownership transition",
    ],
    reputationScore: 98,
    reputationBasis:
      "32 assignments, 19 owner references, no unresolved incidents",
    businessesAssisted: 32,
    status: "currently_assigned",
    bio: "Works with owners planning an exit within three to five years. Specializes in transitioning operations to an internal successor.",
    operatingHistory: [
      {
        org: "Anchor Partners",
        role: "Fractional operator",
        period: "2018 – present",
      },
      { org: "Northline Retail", role: "COO", period: "2008 – 2018" },
    ],
    references: [
      {
        name: "Amanda Cole",
        role: "CPA, Cole Financial",
        quote:
          "She builds the plan the accountant and the attorney can both sign off on.",
      },
    ],
    businessTypesSupported: ["Coffee shop", "Retail", "Franchise"],
    previousAssignments: [
      {
        business: "Northline Retail",
        duration: "18 months",
        outcome: "Internal succession completed",
      },
    ],
    availabilityDays: buildAvailability([
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0,
    ]),
    mutualConnections: ["Amanda Cole", "Amir Haddad"],
    compatibilityScore: 72,
    compatibilityBasis:
      "Nineteen years operating and succession-transition experience",
    compatibilityUnknowns: "Booked through October and fourteen miles away",
  },
];

export const connections: PartnerConnection[] = [
  {
    partnerId: "ptr_marcus",
    stage: "backup_operator",
    saved: true,
    connectedAt: "2025-11-04",
  },
  {
    partnerId: "ptr_lena",
    stage: "worked_together",
    saved: true,
    connectedAt: "2026-01-19",
  },
  {
    partnerId: "ptr_amir",
    stage: "discovered",
    saved: false,
    connectedAt: null,
  },
  {
    partnerId: "ptr_soleil",
    stage: "connected",
    saved: true,
    connectedAt: "2026-06-02",
  },
  {
    partnerId: "ptr_grace",
    stage: "discovered",
    saved: false,
    connectedAt: null,
  },
];

export const assignments: PartnerAssignment[] = [
  {
    id: "asg_1",
    partnerId: "ptr_marcus",
    businessId: business.id,
    role: "primary",
    startedAt: "2025-11-04",
  },
  {
    id: "asg_2",
    partnerId: "ptr_lena",
    businessId: business.id,
    role: "secondary",
    startedAt: "2026-01-19",
  },
];

export const continuityPlan: ContinuityPlan = {
  businessId: business.id,
  readinessScore: 82,
  primaryOperatorId: "ptr_marcus",
  secondaryOperatorId: "ptr_lena",
  documentationStatus: "8 of 11 procedures documented",
  // Matches `rules` below: two enabled, one disabled.
  automationStatus: "2 triggers active, 1 paused",
  lastReviewedAt: "2026-06-14",
  autonomyDays: 1,
};

/** Rehearsal history. A plan is only as good as its last drill (§67). */
export const drillHistory: DrillResult[] = [
  {
    scenarioKey: "short_absence",
    ranAt: "2026-05-02",
    coveredHours: 24,
    ownerInterventions: 2,
    blockers: [
      "Marcus could not approve the Sightglass invoice — over the $2,500 ceiling",
      "Payroll run required the owner's login",
    ],
  },
];

export const scenarios: ContinuityScenario[] = [
  {
    key: "short_absence",
    name: "Short absence",
    trigger: "Owner marks themselves unavailable for more than 24 hours",
    assignedPartnerId: "ptr_marcus",
    duration: "Up to 7 days",
    permissions: {
      view_finances: "view",
      approve_expenses: "limited",
      schedule_staff: "full",
      contact_vendors: "full",
      manage_payroll: "none",
      issue_refunds: "limited",
      sign_contracts: "none",
    },
    notifications: [
      "Primary partner",
      "General manager",
      "Owner daily summary",
    ],
    reviewSchedule: "Reviewed quarterly",
    state: "tested",
    spendLimit: 5000,
    lastTestedAt: "2026-05-02",
    nextReviewAt: "2026-09-14",
    blockers: [
      "Payroll still requires the owner's login",
      "Sightglass invoices exceed the $2,500 ceiling",
    ],
  },
  {
    key: "medical_leave",
    name: "Medical leave",
    trigger: "Medical leave start date recorded",
    assignedPartnerId: "ptr_marcus",
    duration: "2 – 12 weeks",
    permissions: {
      view_finances: "full",
      approve_expenses: "limited",
      schedule_staff: "full",
      contact_vendors: "full",
      manage_payroll: "limited",
      issue_refunds: "limited",
      sign_contracts: "none",
    },
    notifications: ["Primary partner", "Accountant", "Family contact"],
    reviewSchedule: "Reviewed every 2 weeks",
    state: "ready",
    spendLimit: 7500,
    lastTestedAt: null,
    nextReviewAt: "2026-08-16",
    blockers: ["Never rehearsed — no drill on record"],
  },
  {
    key: "burnout_recovery",
    name: "Burnout recovery",
    trigger: "Owner activates recovery mode manually",
    assignedPartnerId: "ptr_lena",
    duration: "4 – 8 weeks",
    permissions: {
      view_finances: "view",
      approve_expenses: "limited",
      schedule_staff: "full",
      contact_vendors: "limited",
      manage_payroll: "none",
      issue_refunds: "limited",
      sign_contracts: "none",
    },
    notifications: ["Secondary partner", "General manager"],
    reviewSchedule: "Reviewed weekly",
    state: "ready",
    spendLimit: 3000,
    lastTestedAt: null,
    nextReviewAt: "2026-08-09",
    blockers: ["Never rehearsed — no drill on record"],
  },
  {
    key: "extended_leave",
    name: "Extended leave",
    trigger: "Calendar absence longer than 30 days",
    assignedPartnerId: null,
    duration: "1 – 6 months",
    permissions: {},
    notifications: [],
    reviewSchedule: "Not scheduled",
    state: "not_set_up",
    spendLimit: 0,
    lastTestedAt: null,
    nextReviewAt: null,
    blockers: ["No operator assigned", "No permissions defined"],
  },
  {
    key: "emergency_incapacity",
    name: "Emergency incapacity",
    trigger: "Emergency contact activation or 72 hours of inactivity",
    assignedPartnerId: null,
    duration: "Until reassessed",
    permissions: {},
    notifications: [],
    reviewSchedule: "Not scheduled",
    state: "not_set_up",
    spendLimit: 0,
    lastTestedAt: null,
    nextReviewAt: null,
    blockers: ["No operator assigned", "No permissions defined"],
  },
  {
    key: "permanent_succession",
    name: "Permanent succession",
    trigger: "Owner or estate initiates transition",
    assignedPartnerId: null,
    duration: "Permanent",
    permissions: {},
    notifications: [],
    reviewSchedule: "Not scheduled",
    state: "not_set_up",
    spendLimit: 0,
    lastTestedAt: null,
    nextReviewAt: null,
    blockers: ["No operator assigned", "No permissions defined"],
  },
];

export const rules: ContinuityRule[] = [
  {
    id: "rule_1",
    condition: "manual_activation",
    threshold: "More than 24 hours",
    actions: [
      "notify_partner",
      "grant_permissions",
      "notify_accountant",
      "daily_report",
    ],
    spendLimit: 5000,
    enabled: true,
  },
  {
    id: "rule_2",
    condition: "missed_check_ins",
    threshold: "2 consecutive missed check-ins",
    actions: ["notify_partner", "alert_family", "freeze_high_risk"],
    spendLimit: 1500,
    enabled: true,
  },
  {
    id: "rule_3",
    condition: "calendar_absence",
    threshold: "More than 5 days",
    actions: ["assign_operator", "daily_report", "schedule_reassessment"],
    spendLimit: 2500,
    enabled: false,
  },
];

export const emergencyContacts: EmergencyContact[] = [
  {
    id: "ec_1",
    role: "family",
    name: "Rafael Ruiz",
    organization: null,
    phone: "(626) 555-0142",
    email: "rafael.ruiz@example.com",
  },
  {
    id: "ec_2",
    role: "attorney",
    name: "Nora Kim",
    organization: "Kim & Associates",
    phone: "",
    email: "nora@kimlaw.example.com",
  },
  {
    id: "ec_3",
    role: "accountant",
    name: "Amanda Cole",
    organization: "Cole Financial",
    phone: "(626) 555-0188",
    email: "amanda@colefinancial.example.com",
  },
  {
    id: "ec_4",
    role: "insurance",
    name: "",
    organization: null,
    phone: "",
    email: "",
  },
  {
    id: "ec_5",
    role: "primary_partner",
    name: "Marcus Okafor",
    organization: "Verve Coffee",
    phone: "(626) 555-0110",
    email: "marcus@example.com",
  },
  {
    id: "ec_6",
    role: "backup_partner",
    name: "Lena Whitfield",
    organization: null,
    phone: "(626) 555-0173",
    email: "lena@example.com",
  },
];

export const continuityChecklist: ChecklistItem[] = [
  { id: "chk_1", label: "Assign primary partner", done: true },
  { id: "chk_2", label: "Assign backup partner", done: true },
  { id: "chk_3", label: "Document opening procedures", done: true },
  { id: "chk_4", label: "Document payroll process", done: false },
  { id: "chk_5", label: "Define financial limits", done: true },
  { id: "chk_6", label: "Add emergency contacts", done: false },
  { id: "chk_7", label: "Test continuity plan", done: false },
];

export const subscription: Subscription = {
  businessId: business.id,
  tier: "continuity",
  status: "active",
  renewsAt: "2026-09-01",
  seats: 3,
};

export const auditEvents: AuditEvent[] = [
  {
    id: "aud_1",
    actor: "Marcus Okafor",
    action: "Viewed financial summary",
    at: "2026-07-28T09:12:00-07:00",
    context: "Short absence · temporary access",
  },
  {
    id: "aud_2",
    actor: "Dana Ruiz",
    action: "Updated spend limit to $5,000",
    at: "2026-07-26T16:40:00-07:00",
    context: "Continuity rule · manual activation",
  },
  {
    id: "aud_3",
    actor: "Lena Whitfield",
    action: "Emergency access granted",
    at: "2026-05-02T21:03:00-07:00",
    context: "Missed check-in rule triggered",
  },
  {
    id: "aud_4",
    actor: "Dana Ruiz",
    action: "Revoked temporary permissions",
    at: "2026-05-04T08:15:00-07:00",
    context: "Owner returned",
  },
];

export const sessions = [
  {
    id: "ses_1",
    device: "MacBook Pro · Pasadena, CA",
    lastActive: "Active now",
    current: true,
  },
  {
    id: "ses_2",
    device: "iPhone 16 · Pasadena, CA",
    lastActive: "2 hours ago",
    current: false,
  },
  {
    id: "ses_3",
    device: "iPad · Altadena, CA",
    lastActive: "6 days ago",
    current: false,
  },
];

export function partnerById(id: string | null) {
  if (!id) return null;
  return partners.find((p) => p.id === id) ?? null;
}

/** 14-day availability strip starting today. */
function buildAvailability(pattern: number[]) {
  const start = new Date("2026-08-02T00:00:00-07:00");
  return pattern.map((available, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return { date: d.toISOString().slice(0, 10), available: available === 1 };
  });
}
