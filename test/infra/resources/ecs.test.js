import { describe, it, expect } from "vitest";
import { getResourcesByType, loadTemplate } from "../helpers/helpers.js";

describe("@QualityGateStackTest", () => {
  describe("ECS Resources", () => {
    describe("AWS::ECS::Cluster", () => {
      it("should have valid cluster configuration", () => {
        const clusters = getResourcesByType("AWS::ECS::Cluster");
        clusters.forEach(([, cluster]) => {
          expect(cluster.Properties).toBeTypeOf("object");
        });
      });
    });

    describe("AWS::ECS::Service", () => {
      it("should have required properties", () => {
        const services = getResourcesByType("AWS::ECS::Service");
        services.forEach(([, service]) => {
          expect(service.Properties).toHaveProperty("TaskDefinition");
          expect(service.Properties).toHaveProperty("Cluster");
        });
      });
    });

    describe("AWS::ECS::TaskDefinition", () => {
      it("should have required properties", () => {
        const taskDefs = getResourcesByType("AWS::ECS::TaskDefinition");
        taskDefs.forEach(([, taskDef]) => {
          expect(taskDef.Properties).toHaveProperty("ContainerDefinitions");
          expect(taskDef.Properties.ContainerDefinitions).toBeInstanceOf(Array);
        });
      });

      it("should set EQUIFAX_CHECK_ENABLED from the feature flag mapping", () => {
        const taskDefs = getResourcesByType("AWS::ECS::TaskDefinition");
        const envVars = taskDefs.flatMap(([, taskDef]) =>
          taskDef.Properties.ContainerDefinitions.flatMap(
            (container) => container.Environment ?? []
          )
        );
        expect(envVars).toContainEqual({
          Name: "EQUIFAX_CHECK_ENABLED",
          Value: {
            "Fn::FindInMap": [
              "FeatureFlagMapping",
              { Ref: "Environment" },
              "equifaxCheckEnabled"
            ]
          }
        });
      });
    });

    describe("FeatureFlagMapping", () => {
      it("should only enable the Equifax check in dev", () => {
        const { template } = loadTemplate();
        const flags = Object.fromEntries(
          Object.entries(template.Mappings.FeatureFlagMapping).map(
            ([environment, mapping]) => [
              environment,
              mapping.equifaxCheckEnabled
            ]
          )
        );
        expect(flags).toEqual({
          dev: "true",
          build: "false",
          staging: "false",
          integration: "false",
          production: "false"
        });
      });
    });
  });
});
