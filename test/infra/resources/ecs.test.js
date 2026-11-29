import { describe, it, expect } from "vitest";
import { getResourcesByType } from "../helpers/helpers.js";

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
    });
  });
});
