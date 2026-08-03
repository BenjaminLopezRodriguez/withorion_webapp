import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import * as mock from "@/lib/mock-data";

/**
 * Service boundary for the Orion data layer. Every procedure reads from the
 * mock layer today; swapping in Drizzle queries later touches only this file.
 */
export const orionRouter = createTRPCRouter({
  operations: publicProcedure.query(() => ({
    metrics: mock.metrics,
    readinessScore: mock.readinessScore,
    readinessBreakdown: mock.readinessBreakdown,
    alerts: mock.alerts,
    activity: mock.activity,
    upcoming: mock.upcoming,
  })),

  partners: publicProcedure.query(() => ({
    partners: mock.partners,
    connections: mock.connections,
    assignments: mock.assignments,
  })),

  partner: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input }) => mock.partnerById(input.id)),

  continuity: publicProcedure.query(() => ({
    plan: mock.continuityPlan,
    scenarios: mock.scenarios,
    rules: mock.rules,
    emergencyContacts: mock.emergencyContacts,
    checklist: mock.continuityChecklist,
  })),

  settings: publicProcedure.query(() => ({
    business: mock.business,
    members: mock.members,
    subscription: mock.subscription,
    auditEvents: mock.auditEvents,
    sessions: mock.sessions,
  })),
});
