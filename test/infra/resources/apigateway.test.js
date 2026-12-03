import { describe, it, expect } from "vitest";
import { getResourcesByType } from "../helpers/helpers.js";

describe("@QualityGateStackTest", () => {
  describe("API Gateway V2 Resources", () => {
    describe("AWS::ApiGatewayV2::Api", () => {
      it("should have required properties", () => {
        const apis = getResourcesByType("AWS::ApiGatewayV2::Api");
        apis.forEach(([, api]) => {
          expect(api.Properties).toHaveProperty("Name");
          expect(api.Properties).toHaveProperty("ProtocolType");
        });
      });
    });

    describe("AWS::ApiGatewayV2::Integration", () => {
      it("should have required properties", () => {
        const integrations = getResourcesByType(
          "AWS::ApiGatewayV2::Integration"
        );
        integrations.forEach(([, integration]) => {
          expect(integration.Properties).toHaveProperty("ApiId");
          expect(integration.Properties).toHaveProperty("IntegrationType");
        });
      });
    });

    describe("AWS::ApiGatewayV2::Route", () => {
      it("should have required properties", () => {
        const routes = getResourcesByType("AWS::ApiGatewayV2::Route");
        routes.forEach(([, route]) => {
          expect(route.Properties).toHaveProperty("ApiId");
          expect(route.Properties).toHaveProperty("RouteKey");
        });
      });
    });

    describe("AWS::ApiGatewayV2::Stage", () => {
      it("should have required properties", () => {
        const stages = getResourcesByType("AWS::ApiGatewayV2::Stage");
        stages.forEach(([, stage]) => {
          expect(stage.Properties).toHaveProperty("ApiId");
          expect(stage.Properties).toHaveProperty("StageName");
        });
      });
    });
  });
});
