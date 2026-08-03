/**
 * Orion schema — minimal and extensible. Shapes mirror src/lib/types.ts, which
 * the mock-data layer serves today. JSONB columns hold the flexible bits
 * (permission maps, action lists) so rules can evolve without migrations.
 */
import { sql } from "drizzle-orm";
import { index, pgTableCreator, primaryKey } from "drizzle-orm/pg-core";

export const createTable = pgTableCreator((name) => `orion_${name}`);

export const users = createTable("user", (d) => ({
  id: d.varchar({ length: 255 }).primaryKey(),
  workosId: d.varchar({ length: 255 }).unique(),
  name: d.varchar({ length: 255 }).notNull(),
  email: d.varchar({ length: 255 }).notNull().unique(),
  avatarUrl: d.varchar({ length: 1024 }),
  role: d.varchar({ length: 32 }).notNull().default("owner"),
  createdAt: d
    .timestamp({ withTimezone: true })
    .default(sql`now()`)
    .notNull(),
}));

export const businesses = createTable("business", (d) => ({
  id: d.varchar({ length: 255 }).primaryKey(),
  name: d.varchar({ length: 255 }).notNull(),
  type: d.varchar({ length: 128 }).notNull(),
  location: d.varchar({ length: 255 }).notNull(),
  ownerId: d.varchar({ length: 255 }).notNull(),
  operatingHours: d.varchar({ length: 255 }),
  employeeCount: d.integer().notNull().default(0),
  annualRevenueRange: d.varchar({ length: 64 }),
  createdAt: d
    .timestamp({ withTimezone: true })
    .default(sql`now()`)
    .notNull(),
}));

export const businessMembers = createTable(
  "business_member",
  (d) => ({
    businessId: d.varchar({ length: 255 }).notNull(),
    userId: d.varchar({ length: 255 }).notNull(),
    title: d.varchar({ length: 128 }),
    role: d.varchar({ length: 32 }).notNull().default("staff"),
  }),
  (t) => [
    primaryKey({ columns: [t.businessId, t.userId] }),
    index("member_business_idx").on(t.businessId),
  ],
);

export const partnerProfiles = createTable(
  "partner_profile",
  (d) => ({
    id: d.varchar({ length: 255 }).primaryKey(),
    userId: d.varchar({ length: 255 }),
    name: d.varchar({ length: 255 }).notNull(),
    currentRole: d.varchar({ length: 255 }),
    yearsOperating: d.integer().notNull().default(0),
    location: d.varchar({ length: 255 }),
    availability: d.varchar({ length: 255 }),
    reputationScore: d.integer().notNull().default(0),
    businessesAssisted: d.integer().notNull().default(0),
    status: d
      .varchar({ length: 48 })
      .notNull()
      .default("open_to_introductions"),
    bio: d.text(),
    industries: d.jsonb().$type<string[]>().default([]),
    verifiedSkills: d.jsonb().$type<string[]>().default([]),
  }),
  (t) => [index("partner_status_idx").on(t.status)],
);

export const partnerConnections = createTable(
  "partner_connection",
  (d) => ({
    businessId: d.varchar({ length: 255 }).notNull(),
    partnerId: d.varchar({ length: 255 }).notNull(),
    stage: d.varchar({ length: 32 }).notNull().default("discovered"),
    saved: d.boolean().notNull().default(false),
    connectedAt: d.timestamp({ withTimezone: true }),
  }),
  (t) => [primaryKey({ columns: [t.businessId, t.partnerId] })],
);

export const partnerAssignments = createTable("partner_assignment", (d) => ({
  id: d.varchar({ length: 255 }).primaryKey(),
  businessId: d.varchar({ length: 255 }).notNull(),
  partnerId: d.varchar({ length: 255 }).notNull(),
  role: d.varchar({ length: 32 }).notNull().default("primary"),
  startedAt: d.timestamp({ withTimezone: true }).notNull(),
  endedAt: d.timestamp({ withTimezone: true }),
}));

export const operationalMetrics = createTable(
  "operational_metric",
  (d) => ({
    id: d.varchar({ length: 255 }).primaryKey(),
    businessId: d.varchar({ length: 255 }).notNull(),
    key: d.varchar({ length: 64 }).notNull(),
    label: d.varchar({ length: 128 }).notNull(),
    value: d.varchar({ length: 64 }).notNull(),
    trend: d.varchar({ length: 16 }).notNull().default("flat"),
    recordedAt: d
      .timestamp({ withTimezone: true })
      .default(sql`now()`)
      .notNull(),
  }),
  (t) => [index("metric_business_idx").on(t.businessId, t.recordedAt)],
);

export const operationalAlerts = createTable(
  "operational_alert",
  (d) => ({
    id: d.varchar({ length: 255 }).primaryKey(),
    businessId: d.varchar({ length: 255 }).notNull(),
    title: d.varchar({ length: 255 }).notNull(),
    detail: d.text(),
    severity: d.varchar({ length: 16 }).notNull().default("medium"),
    category: d.varchar({ length: 32 }).notNull(),
    resolvedAt: d.timestamp({ withTimezone: true }),
  }),
  (t) => [index("alert_business_idx").on(t.businessId, t.severity)],
);

export const continuityPlans = createTable("continuity_plan", (d) => ({
  businessId: d.varchar({ length: 255 }).primaryKey(),
  readinessScore: d.integer().notNull().default(0),
  primaryOperatorId: d.varchar({ length: 255 }),
  secondaryOperatorId: d.varchar({ length: 255 }),
  documentationStatus: d.varchar({ length: 255 }),
  automationStatus: d.varchar({ length: 255 }),
  lastReviewedAt: d.timestamp({ withTimezone: true }),
}));

export const continuityScenarios = createTable(
  "continuity_scenario",
  (d) => ({
    businessId: d.varchar({ length: 255 }).notNull(),
    key: d.varchar({ length: 48 }).notNull(),
    name: d.varchar({ length: 128 }).notNull(),
    trigger: d.text(),
    assignedPartnerId: d.varchar({ length: 255 }),
    duration: d.varchar({ length: 64 }),
    notifications: d.jsonb().$type<string[]>().default([]),
    reviewSchedule: d.varchar({ length: 128 }),
    configured: d.boolean().notNull().default(false),
  }),
  (t) => [primaryKey({ columns: [t.businessId, t.key] })],
);

export const continuityRules = createTable(
  "continuity_rule",
  (d) => ({
    id: d.varchar({ length: 255 }).primaryKey(),
    businessId: d.varchar({ length: 255 }).notNull(),
    condition: d.varchar({ length: 48 }).notNull(),
    threshold: d.varchar({ length: 128 }),
    actions: d.jsonb().$type<string[]>().default([]),
    spendLimit: d.integer().notNull().default(0),
    enabled: d.boolean().notNull().default(true),
  }),
  (t) => [index("rule_business_idx").on(t.businessId)],
);

export const temporaryPermissions = createTable(
  "temporary_permission",
  (d) => ({
    businessId: d.varchar({ length: 255 }).notNull(),
    scenarioKey: d.varchar({ length: 48 }).notNull(),
    permission: d.varchar({ length: 48 }).notNull(),
    level: d.varchar({ length: 16 }).notNull().default("none"),
  }),
  (t) => [primaryKey({ columns: [t.businessId, t.scenarioKey, t.permission] })],
);

export const emergencyContacts = createTable(
  "emergency_contact",
  (d) => ({
    id: d.varchar({ length: 255 }).primaryKey(),
    businessId: d.varchar({ length: 255 }).notNull(),
    role: d.varchar({ length: 32 }).notNull(),
    name: d.varchar({ length: 255 }),
    organization: d.varchar({ length: 255 }),
    phone: d.varchar({ length: 64 }),
    email: d.varchar({ length: 255 }),
  }),
  (t) => [index("contact_business_idx").on(t.businessId)],
);

export const subscriptions = createTable("subscription", (d) => ({
  businessId: d.varchar({ length: 255 }).primaryKey(),
  tier: d.varchar({ length: 32 }).notNull().default("essential"),
  status: d.varchar({ length: 32 }).notNull().default("active"),
  seats: d.integer().notNull().default(1),
  renewsAt: d.timestamp({ withTimezone: true }),
  // Stripe-ready: populated once billing is wired.
  stripeCustomerId: d.varchar({ length: 255 }),
  stripeSubscriptionId: d.varchar({ length: 255 }),
  stripePriceId: d.varchar({ length: 255 }),
}));

export const auditEvents = createTable(
  "audit_event",
  (d) => ({
    id: d.varchar({ length: 255 }).primaryKey(),
    businessId: d.varchar({ length: 255 }).notNull(),
    actor: d.varchar({ length: 255 }).notNull(),
    action: d.varchar({ length: 255 }).notNull(),
    context: d.varchar({ length: 255 }),
    at: d
      .timestamp({ withTimezone: true })
      .default(sql`now()`)
      .notNull(),
  }),
  (t) => [index("audit_business_idx").on(t.businessId, t.at)],
);
