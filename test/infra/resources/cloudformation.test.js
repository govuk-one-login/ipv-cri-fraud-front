import { describe, it, expect } from "vitest";
import { getResourcesByType } from "../helpers/helpers.js";

describe("@QualityGateStackTest", () => {
  describe("CloudFormation Resources", () => {
    describe("AWS::CloudFormation::Stack", () => {
      it("should have required properties", () => {
        const stacks = getResourcesByType("AWS::CloudFormation::Stack");
        stacks.forEach(([, stack]) => {
          expect(stack.Properties).toHaveProperty("TemplateURL");
        });
      });

      it("should have valid template URL", () => {
        const stacks = getResourcesByType("AWS::CloudFormation::Stack");
        stacks.forEach(([, stack]) => {
          if (stack.Properties?.TemplateURL) {
            expect(stack.Properties.TemplateURL).toBeTypeOf("string");
          }
        });
      });
    });
  });
});
