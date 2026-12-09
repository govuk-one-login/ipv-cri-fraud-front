import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import path from "node:path";
import { appSetup } from "@govuk-one-login/di-ipv-cri-common-express/bootstrap/index.js";
import { setI18n } from "@govuk-one-login/di-ipv-cri-common-express/lib/i18next/index.js";
import { locals, localsMiddleware } from "@govuk-one-login/frontend-ui";
import { createApp } from "./app-bootstrap.js";
import { routingService } from "./router.js";

vi.mock("@govuk-one-login/di-ipv-cri-common-express/bootstrap/index.js");
vi.mock("@govuk-one-login/di-ipv-cri-common-express/lib/i18next/index.js", {
  spy: true
});
vi.mock("@govuk-one-login/frontend-ui", { spy: true });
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
    vi.mocked(appSetup).mockResolvedValue({ app, router });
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
    await createApp();

    expect(app.set).toHaveBeenCalledWith(
      "APP.GTM.GA4_CONTAINER_ID",
      "GTM-XXXXXXX"
    );
    expect(app.set).toHaveBeenCalledWith(
      "APP.GTM.ANALYTICS_COOKIE_DOMAIN",
      "localhost"
    );
    expect(app.set).toHaveBeenCalledWith("APP.GTM.GA4_ENABLED", true);
  });

  it("sets Device Intelligence config", async () => {
    await createApp();

    expect(app.set).toHaveBeenCalledWith(
      "APP.DEVICE_INTELLIGENCE_ENABLED",
      false
    );
    expect(app.set).toHaveBeenCalledWith(
      "APP.DEVICE_INTELLIGENCE_DOMAIN",
      "localhost"
    );
  });

  it("sets Language Toggle config", async () => {
    await createApp();

    expect(app.set).toHaveBeenCalledWith("APP.LANGUAGE_TOGGLE_ENABLED", true);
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
    const runMiddlewareSetupFn = async () => {
      await createApp();
      const [{ middlewareSetupFn }] = vi.mocked(appSetup).mock.calls[0];
      middlewareSetupFn(app);
    };

    it("sets up i18next at app level", async () => {
      await runMiddlewareSetupFn();

      expect(setI18n).toHaveBeenCalledWith(
        expect.objectContaining({
          router: app,
          config: { secure: true, cookieDomain: "localhost" }
        })
      );
    });

    it("sets up frontend-ui locals after i18next", async () => {
      await runMiddlewareSetupFn();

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
      await runMiddlewareSetupFn();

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
