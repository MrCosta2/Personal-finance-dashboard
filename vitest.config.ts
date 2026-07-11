import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    // Mirror the tsconfig `@/*` alias so tests import the same way app code does.
    alias: { "@": resolve(__dirname, "src") },
  },
});
