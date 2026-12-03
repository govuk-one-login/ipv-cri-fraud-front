import { describe, it, expect } from "vitest";
import { getResourcesByType } from "../helpers/helpers.js";

describe("@QualityGateStackTest", () => {
  describe("IAM Resources", () => {
    describe("AWS::IAM::Role", () => {
      it("should have required properties", () => {
        const roles = getResourcesByType("AWS::IAM::Role");
        roles.forEach(([, role]) => {
          expect(role.Properties).toHaveProperty("AssumeRolePolicyDocument");
          expect(role.Properties.AssumeRolePolicyDocument).toBeTypeOf("object");
        });
      });

      it("should have valid trust policy", () => {
        const roles = getResourcesByType("AWS::IAM::Role");
        roles.forEach(([, role]) => {
          const trustPolicy = role.Properties.AssumeRolePolicyDocument;
          expect(trustPolicy).toHaveProperty("Version");
          expect(trustPolicy).toHaveProperty("Statement");
          expect(trustPolicy.Statement).toBeInstanceOf(Array);
        });
      });
    });
  });
});
