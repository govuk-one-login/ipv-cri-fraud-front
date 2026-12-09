import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import path from "node:path";
import { appSetup } from "@govuk-one-login/di-ipv-cri-common-express/bootstrap/index.js";
import { setI18n } from "@govuk-one-login/di-ipv-cri-common-express/lib/i18next/index.js";
import {
  locals,
  localsMiddleware,
  settings
} from "@govuk-one-login/frontend-ui";
import { createApp } from "./app-bootstrap.js";
import { config } from "./lib/config.js";
import { routingService } from "./router.js";

vi.mock("@govuk-one-login/di-ipv-cri-common-express/bootstrap/index.js");
vi.mock("@govuk-one-login/di-ipv-cri-common-express/lib/i18next/index.js", {
  spy: true
});
vi.mock("@govuk-one-login/frontend-ui", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    localsMiddleware: vi.fn(actual.localsMiddleware),
    settings: {
      setGTM: vi.fn(),
      setDeviceIntelligence: vi.fn(),
      setLanguageToggle: vi.fn()
    }
  };
});
vi.mock("./router.js");

describe("createApp", () => {
  let app;
  let router;
  let nunjucks;

  beforeEach(() => {
    nunjucks = { addGlobal: vi.fn() };
    app = {
      set: vi.fn(),
      use: vi.fn(),
      get: vi.fn().mockReturnValue(nunjucks)
    };
    router = { use: vi.fn() };
    vi.mocked(appSetup).mockImplementation(async ({ middlewareSetupFn }) => {
      middlewareSetupFn(app);
      return { app, router };
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it("returns the app and router from common express", async () => {
    await expect(createApp()).resolves.toEqual({ app, router });
  });

  it("passes the application config to common express", async () => {
    await createApp();

    expect(appSetup).toHaveBeenCalledOnce();
    expect(appSetup).toHaveBeenCalledWith(
      expect.objectContaining({
        config: { APP_ROOT: import.meta.dirname },
        port: false,
        session: expect.objectContaining({ cookieName: "service_session" }),
        helmet: expect.objectContaining({
          contentSecurityPolicy: expect.any(Object)
        }),
        redis: false,
        urls: {
          public: "/public",
          publicImages: "/public/images"
        },
        publicDirs: ["../dist/public"],
        publicImagesDirs: ["../dist/public/images"],
        views: [path.resolve("node_modules/@govuk-one-login/"), "views"],
        middlewareSetupFn: expect.any(Function),
        overloadProtection: expect.any(Object)
      })
    );
  });

  it("sets API and OAuth config", async () => {
    await createApp();

    expect(app.set).toHaveBeenCalledWith(
      "API.BASE_URL",
      "http://localhost:5007"
    );
    expect(app.set).toHaveBeenCalledWith("API.PATHS.SESSION", "/session");
    expect(app.set).toHaveBeenCalledWith(
      "API.PATHS.AUTHORIZATION",
      "/authorization"
    );
    expect(app.set).toHaveBeenCalledWith("APP.PATHS.ENTRYPOINT", "/");
  });

  it("sets GTM config", async () => {
    const { GTM } = config.APP;
    const originalGtm = { ...GTM };

    Object.keys(GTM).forEach((key) => (GTM[key] = key));

    try {
      await createApp();
    } finally {
      Object.assign(GTM, originalGtm);
    }

    expect(settings.setGTM).toHaveBeenCalledWith({
      app,
      ga4ContainerId: "GA4_ID",
      analyticsCookieDomain: "ANALYTICS_COOKIE_DOMAIN",
      ga4Enabled: "GA4_ENABLED",
      ga4PageViewEnabled: "GA4_PAGE_VIEW_ENABLED",
      ga4FormResponseEnabled: "GA4_FORM_RESPONSE_ENABLED",
      ga4FormErrorEnabled: "GA4_FORM_ERROR_ENABLED",
      ga4FormChangeEnabled: "GA4_FORM_CHANGE_ENABLED",
      ga4NavigationEnabled: "GA4_NAVIGATION_ENABLED",
      ga4SelectContentEnabled: "GA4_SELECT_CONTENT_ENABLED",
      analyticsDataSensitive: "ANALYTICS_DATA_SENSITIVE"
    });
  });

  it("sets Device Intelligence config", async () => {
    await createApp();

    expect(settings.setDeviceIntelligence).toHaveBeenCalledWith({
      app,
      deviceIntelligenceEnabled: config.APP.DEVICE_INTELLIGENCE_ENABLED,
      deviceIntelligenceDomain: config.APP.DEVICE_INTELLIGENCE_DOMAIN
    });
  });

  it("shows the Language Toggle unless it is disabled", async () => {
    await createApp();

    expect(settings.setLanguageToggle).toHaveBeenCalledWith({
      app,
      showLanguageToggle: !config.APP.LANGUAGE_TOGGLE_DISABLED
    });
  });

  it("adds the getContext nunjucks global", async () => {
    await createApp();

    expect(nunjucks.addGlobal).toHaveBeenCalledWith(
      "getContext",
      expect.any(Function)
    );
  });

  it("registers the routes on the router", async () => {
    await createApp();

    expect(routingService).toHaveBeenCalledWith(router);
  });

  describe("middlewareSetupFn", () => {
    it("sets up i18next at app level", async () => {
      const { GTM } = config.APP;
      const originalCookieDomain = GTM.ANALYTICS_COOKIE_DOMAIN;
      GTM.ANALYTICS_COOKIE_DOMAIN = "cookie.domain.test";

      try {
        await createApp();
      } finally {
        GTM.ANALYTICS_COOKIE_DOMAIN = originalCookieDomain;
      }

      expect(setI18n).toHaveBeenCalledWith({
        router: app,
        config: { secure: true, cookieDomain: "cookie.domain.test" }
      });
    });

    it("sets up frontend-ui locals after i18next", async () => {
      await createApp();

      expect(localsMiddleware).toHaveBeenCalledWith(app, nunjucks);

      const localsCall = app.use.mock.calls.findIndex(
        ([arg]) => arg === vi.mocked(localsMiddleware).mock.results[0].value
      );

      expect(localsCall).toBeGreaterThanOrEqual(0);
      expect(vi.mocked(setI18n).mock.invocationCallOrder[0]).toBeLessThan(
        app.use.mock.invocationCallOrder[localsCall]
      );
    });

    it("sets language toggle locals after i18next", async () => {
      await createApp();

      const toggleCall = app.use.mock.calls.findIndex(
        ([arg]) => arg === locals.getLanguageToggle
      );

      expect(toggleCall).toBeGreaterThanOrEqual(0);
      expect(vi.mocked(setI18n).mock.invocationCallOrder[0]).toBeLessThan(
        app.use.mock.invocationCallOrder[toggleCall]
      );
    });
  });
});
