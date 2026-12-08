import { describe, expect, it } from "vitest";
import { deriveDeadlineState } from "@/lib/feis-deadline";

describe("deriveDeadlineState (feis registration deadline)", () => {
  it("passes through a held state from the column", () => {
    expect(deriveDeadlineState({ registration_deadline_state: "verified", registration_closes_on: "2027-01-18" })).toBe(
      "verified",
    );
    expect(deriveDeadlineState({ registration_deadline_state: "not_published", registration_closes_on: null })).toBe(
      "not_published",
    );
    expect(deriveDeadlineState({ registration_deadline_state: "not_verified", registration_closes_on: null })).toBe(
      "not_verified",
    );
  });

  it("derives verified from a held closing date when the column cannot be read", () => {
    expect(deriveDeadlineState({ registration_deadline_state: null, registration_closes_on: "2026-12-15" })).toBe(
      "verified",
    );
    expect(deriveDeadlineState({ registration_closes_on: "2026-12-15" })).toBe("verified");
  });

  it("derives not_verified when neither the column nor a date is held", () => {
    expect(deriveDeadlineState({ registration_deadline_state: null, registration_closes_on: null })).toBe("not_verified");
    expect(deriveDeadlineState({})).toBe("not_verified");
  });

  it("never derives not_published: that state exists only when a pass records it", () => {
    expect(deriveDeadlineState({ registration_deadline_state: undefined, registration_closes_on: null })).not.toBe(
      "not_published",
    );
  });

  it("ignores an unrecognized held value and derives instead", () => {
    expect(deriveDeadlineState({ registration_deadline_state: "bogus", registration_closes_on: "2027-02-08" })).toBe(
      "verified",
    );
    expect(deriveDeadlineState({ registration_deadline_state: "bogus", registration_closes_on: null })).toBe(
      "not_verified",
    );
  });
});
