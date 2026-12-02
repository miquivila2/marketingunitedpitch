import { defineConfig } from "vitest/config";

// Unit tests only (node). Component tests stay in Storybook; see docs/decisions.md, 2026-11-09.
export default defineConfig({
  test: {
    projects: [{ test: { name: "unit", environment: "node", include: ["lib/**/*.test.ts", "scripts/**/*.test.mjs"] } }],
  },
});
