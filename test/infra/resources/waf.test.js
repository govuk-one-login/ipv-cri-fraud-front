import { describe, it, expect } from "vitest";
import { getResourcesByType } from "../helpers/helpers.js";

describe("@QualityGateStackTest", () => {
  describe("WAF Resources", () => {
    describe("AWS::WAFv2::WebACLAssociation", () => {
      it("should have required properties", () => {
        const associations = getResourcesByType(
          "AWS::WAFv2::WebACLAssociation"
        );
        associations.forEach(([, association]) => {
          expect(association.Properties).toHaveProperty("ResourceArn");
          expect(association.Properties).toHaveProperty("WebACLArn");
        });
      });
    });
  });
});
