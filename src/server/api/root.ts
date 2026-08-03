import { orionRouter } from "@/server/api/routers/orion";
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";

export const appRouter = createTRPCRouter({
  orion: orionRouter,
});

export type AppRouter = typeof appRouter;

/** Server-side caller for RSC usage. */
export const createCaller = createCallerFactory(appRouter);
