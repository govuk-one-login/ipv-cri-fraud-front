import { describe, expect, it, afterEach, vi } from "vitest";

const loadConfig = async () => {
  vi.resetModules();
  const { config } = await import("./config.js");
  return config;
};

describe("config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe("boolean env vars", () => {
    it("uses the default when unset", async () => {
      vi.stubEnv("GA4_ENABLED", undefined);
      vi.stubEnv("DEVICE_INTELLIGENCE_ENABLED", undefined);

      const { APP } = await loadConfig();

      expect(APP.GTM.GA4_ENABLED).toBe(true);
      expect(APP.DEVICE_INTELLIGENCE_ENABLED).toBe(false);
    });

    it("uses the default when empty", async () => {
      vi.stubEnv("GA4_ENABLED", "");
      vi.stubEnv("DEVICE_INTELLIGENCE_ENABLED", "");

      const { APP } = await loadConfig();

      expect(APP.GTM.GA4_ENABLED).toBe(true);
      expect(APP.DEVICE_INTELLIGENCE_ENABLED).toBe(false);
    });

    it('converts "true" and "false"', async () => {
      vi.stubEnv("GA4_ENABLED", "false");
      vi.stubEnv("DEVICE_INTELLIGENCE_ENABLED", "true");

      const { APP } = await loadConfig();

      expect(APP.GTM.GA4_ENABLED).toBe(false);
      expect(APP.DEVICE_INTELLIGENCE_ENABLED).toBe(true);
    });

    it("leaves the language toggle enabled by default", async () => {
      vi.stubEnv("LANGUAGE_TOGGLE_DISABLED", undefined);

      const { APP } = await loadConfig();

      expect(APP.LANGUAGE_TOGGLE_DISABLED).toBe(false);
    });
  });
});
