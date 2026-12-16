import { describe, expect, it, beforeEach, vi, afterEach } from "vitest";
import { featureSets } from "./feature-sets.js";
import { config } from "../../lib/config.js";
import { createDefaultReqResNext } from "../../../test/utils/vi-helpers.js";

describe("feature sets", () => {
  let req;
  let res;
  let next;
  const originalEquifaxCheckEnabled = config.EQUIFAX_CHECK_ENABLED;

  beforeEach(() => {
    const setup = createDefaultReqResNext();
    req = setup.req;
    res = setup.res;
    next = setup.next;
    config.EQUIFAX_CHECK_ENABLED = true;
  });
  afterEach(() => {
    config.EQUIFAX_CHECK_ENABLED = originalEquifaxCheckEnabled;
    vi.resetAllMocks();
  });

  describe("when the Equifax check is disabled", () => {
    beforeEach(() => {
      config.EQUIFAX_CHECK_ENABLED = false;
      req = {
        query: {},
        session: {}
      };
      res = {};
    });

    it("should default provider to experian if featureSet is equifax", async () => {
      req.query.featureSet = "equifax";
      await featureSets(req, res, next);
      expect(req.session.featureSet).toBe("equifax");
      expect(req.session.provider).toBe("experian");
      expect(next).toHaveBeenCalledOnce();
    });

    it("should default provider to experian if featureSet contains equifax", async () => {
      req.query.featureSet = "F01,equifax";
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("experian");
    });

    it("should override an existing equifax provider with experian", async () => {
      req.session.provider = "equifax";
      req.query.featureSet = undefined;
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("experian");
      expect(next).toHaveBeenCalledOnce();
    });

    it("should not set provider if the featureSet is invalid", async () => {
      req.query.featureSet = "invalid-featureset";
      await featureSets(req, res, next);
      expect(req.session.provider).toBeUndefined();
    });
  });

  describe("validateFeatureSet", () => {
    beforeEach(() => {
      req = {
        query: {},
        session: {}
      };
      res = {};
    });

    it("should call next if featureSet is valid", async () => {
      req.query.featureSet = "F01";
      await featureSets(req, res, next);
      expect(req.session.featureSet).toBe("F01");
      expect(next).toHaveBeenCalledOnce();
    });

    it("should call next if comma delimited featureSet is valid", async () => {
      req.query.featureSet = "F01,F02";
      await featureSets(req, res, next);
      expect(req.session.featureSet).toBe("F01,F02");
      expect(next).toHaveBeenCalledOnce();
    });

    it("should throw an error if featureSet is invalid", async () => {
      req.query.featureSet = "invalid-featureset";
      await featureSets(req, res, next);
      const err = next.mock.calls[0][0];
      expect(err).toBeInstanceOf(Error);
      expect(err.message).toBe("Invalid feature set ID");
      expect(req.session.featureSet).toBeUndefined();
    });

    it("should throw an error if comma delimited featureSet is invalid", async () => {
      req.query.featureSet = "FO1, F02";
      await featureSets(req, res, next);
      const err = next.mock.calls[0][0];
      expect(err).toBeInstanceOf(Error);
      expect(err.message).toBe("Invalid feature set ID");
      expect(req.session.featureSet).toBeUndefined();
    });

    it("should throw an error if featureSet is empty", async () => {
      req.query.featureSet = "";
      await featureSets(req, res, next);
      const err = next.mock.calls[0][0];
      expect(err).toBeInstanceOf(Error);
      expect(err.message).toBe("Invalid feature set ID");
      expect(req.session.featureSet).toBeUndefined();
    });

    it("should throw an error if featureSet is blank", async () => {
      req.query.featureSet = " ";
      await featureSets(req, res, next);
      const err = next.mock.calls[0][0];
      expect(err).toBeInstanceOf(Error);
      expect(err.message).toBe("Invalid feature set ID");
      expect(req.session.featureSet).toBeUndefined();
    });

    it("should set provider to equifax if featureSet is equifax", async () => {
      req.query.featureSet = "equifax";
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("equifax");
      expect(next).toHaveBeenCalledOnce();
    });

    it("should default provider to experian if featureSet is undefined", async () => {
      req.query.featureSet = undefined;
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("experian");
    });

    it("should default provider to experian if featureSet is defined but does not include equifax", async () => {
      req.query.featureSet = "F01";
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("experian");
    });

    it("should set provider to equifax if featureSet contains equifax", async () => {
      req.query.featureSet = "F01,equifax";
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("equifax");
    });

    it("should default provider to experian if featureSet contains improper equifax string", async () => {
      req.query.featureSet = "F01,equifax2";
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("experian");
    });

    it("should use equifax on later requests without a featureSet query while the session featureSet includes equifax", async () => {
      req.query.featureSet = "equifax";
      await featureSets(req, res, next);
      req.query.featureSet = undefined;
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("equifax");
    });

    it("should not keep an equifax provider that is not backed by the session featureSet", async () => {
      req.session.provider = "equifax";
      req.query.featureSet = undefined;
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("experian");
    });

    it("should not set provider if the featureSet is invalid", async () => {
      req.query.featureSet = "invalid-featureset";
      await featureSets(req, res, next);
      expect(req.session.provider).toBeUndefined();
    });

    it("should switch back to experian if a later featureSet does not include equifax", async () => {
      req.query.featureSet = "equifax";
      await featureSets(req, res, next);
      req.query.featureSet = "F01";
      await featureSets(req, res, next);
      expect(req.session.provider).toBe("experian");
    });

    it("should call next if featureSet is undefined", async () => {
      req.query.featureSet = undefined;
      await featureSets(req, res, next);
      expect(req.session.featureSet).toBeUndefined();
      expect(next).toHaveBeenCalledOnce();
    });
  });
});
