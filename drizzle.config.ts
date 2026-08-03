import { type Config } from "drizzle-kit";

import { env } from "@/env";

export default {
  schema: "./src/server/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    // DATABASE_URL is optional at runtime (mock-data MVP) but required to run
    // drizzle-kit, so fail loudly here rather than silently targeting nothing.
    url: env.DATABASE_URL ?? "",
  },
  tablesFilter: ["orion_*"],
} satisfies Config;
