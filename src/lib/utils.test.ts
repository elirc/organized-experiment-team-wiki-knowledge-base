import { describe, expect, it } from "vitest";

import { pickTagColor, slugify, toTagList } from "@/lib/utils";

describe("utils", () => {
  it("slugifies page titles into route-safe values", () => {
    expect(slugify("Service Boundary Guidelines")).toBe("service-boundary-guidelines");
    expect(slugify("  Draft: Q2 Rollout Plan  ")).toBe("draft-q2-rollout-plan");
  });

  it("normalizes comma-separated tags", () => {
    expect(toTagList("Architecture, Runbook, Architecture, Onboarding")).toEqual([
      "Architecture",
      "Runbook",
      "Onboarding"
    ]);
  });

  it("returns stable tag colors for the same tag", () => {
    expect(pickTagColor("Architecture")).toBe(pickTagColor("Architecture"));
    expect(pickTagColor("Architecture")).not.toBe("");
  });
});
