import { defineConfig } from "vitest/config";

// CloudFormation template tests (test/infra). Kept separate from the unit
// config so they never contribute to, or overwrite, unit coverage.
export default defineConfig({
  test: {
    include: ["test/infra/**/*.test.js"],
    environment: "node"
  }
});
