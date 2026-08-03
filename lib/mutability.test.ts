import { describe, expect, it } from "vitest";

import { assertMutable, MutabilityError } from "./mutability";

describe("assertMutable", () => {
  it("accepts a mutation against today when clientToday is plausible", () => {
    const now = new Date("2026-08-03T12:00:00Z");
    expect(() =>
      assertMutable("2026-08-03", "2026-08-03", now)
    ).not.toThrow();
  });

  it("rejects a mutation against a date that is not the client's today", () => {
    const now = new Date("2026-08-03T12:00:00Z");
    expect(() => assertMutable("2026-08-02", "2026-08-03", now)).toThrow(
      MutabilityError
    );
  });

  it("rejects a malformed clientToday", () => {
    const now = new Date("2026-08-03T12:00:00Z");
    expect(() => assertMutable("2026-08-03", "not-a-date", now)).toThrow(
      MutabilityError
    );
  });

  describe("offset sanity-check (-12h..+14h)", () => {
    // now = 2026-08-03T00:00:00Z
    // earliest plausible local date (-12h) => 2026-08-02
    // latest plausible local date   (+14h) => 2026-08-03
    const now = new Date("2026-08-03T00:00:00Z");

    it("accepts the earliest boundary (-12h)", () => {
      expect(() =>
        assertMutable("2026-08-02", "2026-08-02", now)
      ).not.toThrow();
    });

    it("accepts the latest boundary (+14h)", () => {
      expect(() =>
        assertMutable("2026-08-03", "2026-08-03", now)
      ).not.toThrow();
    });

    it("rejects a clientToday one day earlier than the -12h boundary allows", () => {
      expect(() => assertMutable("2026-08-01", "2026-08-01", now)).toThrow(
        MutabilityError
      );
    });

    it("rejects a clientToday one day later than the +14h boundary allows", () => {
      expect(() => assertMutable("2026-08-04", "2026-08-04", now)).toThrow(
        MutabilityError
      );
    });
  });
});
