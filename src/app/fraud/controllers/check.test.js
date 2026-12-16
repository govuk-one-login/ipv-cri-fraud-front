import { describe, expect, it, beforeEach, vi, afterEach } from "vitest";
import Controller from "hmpo-form-wizard/lib/controller/index.js";
import { FraudCheckController } from "./check.js";
import { createDefaultReqResNext } from "../../../../test/utils/vi-helpers.js";
import { config } from "../../../lib/config.js";

const sessionId = "some-session-id";

describe("check controller", () => {
  const check = new FraudCheckController({ route: "/test" });

  let req;
  let res;
  let next;

  beforeEach(() => {
    const setup = createDefaultReqResNext();
    req = setup.req;
    res = setup.res;
    next = setup.next;

    req.session.tokenId = sessionId;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should be an instance of BaseController", () => {
    expect(check).toBeInstanceOf(Controller);
  });

  it("should expose the session provider to the template", () => {
    req.session.provider = "equifax";
    const callback = vi.fn();

    check.locals(req, res, callback);

    expect(callback).toHaveBeenCalledWith(
      null,
      expect.objectContaining({ provider: "equifax" })
    );
  });

  it("should expose the experian name and privacy URL to the template", () => {
    req.session.provider = "experian";
    const callback = vi.fn();

    check.locals(req, res, callback);

    expect(callback).toHaveBeenCalledWith(
      null,
      expect.objectContaining({
        providerName: "Experian",
        providerUrl: expect.stringMatching(
          /^https:\/\/www\.experian\.co\.uk\/privacy\//
        )
      })
    );
  });

  it("should expose the equifax name without a URL to the template", () => {
    req.session.provider = "equifax";
    const callback = vi.fn();

    check.locals(req, res, callback);

    const locals = callback.mock.calls[0][1];
    expect(locals.providerName).toBe("Equifax");
    expect(locals.providerUrl).toBeUndefined();
  });

  it("should fall back to experian details if the provider is not set", () => {
    const callback = vi.fn();

    check.locals(req, res, callback);

    expect(callback).toHaveBeenCalledWith(
      null,
      expect.objectContaining({ providerName: "Experian" })
    );
  });

  it("should call the v1 identity-check lambda and continue the journey by default", async () => {
    req.customFetch = vi.fn().mockResolvedValue(new Response());

    await check.saveValues(req, res, next);

    expect(req.customFetch).toHaveBeenCalledWith("/identity-check", {
      method: "POST",
      headers: { session_id: sessionId },
      timeoutMs: 30_000
    });
  });

  it("should forward errors to the callback", async () => {
    const error = new Error("identity-check unavailable");
    req.customFetch = vi.fn().mockRejectedValue(error);

    await check.saveValues(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  describe("when the provider is equifax", () => {
    const originalEquifaxBaseUrl = config.API.EQUIFAX_BASE_URL;

    afterEach(() => {
      config.API.EQUIFAX_BASE_URL = originalEquifaxBaseUrl;
    });

    it("should forward a clear error and make no request if the equifax base URL is not configured", async () => {
      req.session.provider = "equifax";
      config.API.EQUIFAX_BASE_URL = undefined;
      const fetchSpy = vi.spyOn(globalThis, "fetch");

      await check.saveValues(req, res, next);

      expect(fetchSpy).not.toHaveBeenCalled();
      expect(req.customFetch).not.toHaveBeenCalled();
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining("EQUIFAX_API_BASE_URL")
        })
      );
    });

    it("should call the equifax identity-check API (v2) and not the default API", async () => {
      req.session.provider = "equifax";
      config.API.EQUIFAX_BASE_URL = "https://EQUIFAX_BASE_URL.example";
      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response());

      await check.saveValues(req, res, next);

      expect(fetchSpy).toHaveBeenCalledWith(
        "https://EQUIFAX_BASE_URL.example/identity-check",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({ session_id: sessionId }),
          signal: expect.any(AbortSignal)
        })
      );
      expect(req.customFetch).not.toHaveBeenCalled();
    });

    it("should forward a non-OK equifax response to the callback as an error", async () => {
      req.session.provider = "equifax";
      config.API.EQUIFAX_BASE_URL = "https://EQUIFAX_BASE_URL.example";
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response("equifax unavailable", {
          status: 500,
          statusText: "Internal Server Error"
        })
      );

      await check.saveValues(req, res, next);

      expect(next).toHaveBeenCalledOnce();
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({ code: 500, body: "equifax unavailable" })
      );
    });
  });
});
