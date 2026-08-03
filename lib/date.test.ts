import { afterEach, describe, expect, it } from "vitest";

import { getClientToday, isValidDateString } from "./date";

const originalTz = process.env.TZ;

function setTimezone(tz: string) {
  process.env.TZ = tz;
}

describe("getClientToday", () => {
  afterEach(() => {
    process.env.TZ = originalTz;
  });

  it("returns the local date in UTC", () => {
    setTimezone("UTC");
    expect(getClientToday(new Date("2026-08-03T12:00:00Z"))).toBe(
      "2026-08-03"
    );
  });

  it("rolls forward to the next day in a positive offset (Tokyo, UTC+9)", () => {
    setTimezone("Asia/Tokyo");
    // 23:30 UTC on the 3rd is already 08:30 on the 4th in Tokyo.
    expect(getClientToday(new Date("2026-08-03T23:30:00Z"))).toBe(
      "2026-08-04"
    );
  });

  it("stays on the previous day in a negative offset (Los Angeles, UTC-7 DST)", () => {
    setTimezone("America/Los_Angeles");
    // 01:00 UTC on the 3rd is still 18:00 on the 2nd in Los Angeles.
    expect(getClientToday(new Date("2026-08-03T01:00:00Z"))).toBe(
      "2026-08-02"
    );
  });

  it("handles the extreme positive offset (Kiritimati, UTC+14)", () => {
    setTimezone("Pacific/Kiritimati");
    expect(getClientToday(new Date("2026-08-03T11:00:00Z"))).toBe(
      "2026-08-04"
    );
  });

  it("handles the extreme negative offset (Etc/GMT+12, UTC-12)", () => {
    setTimezone("Etc/GMT+12");
    expect(getClientToday(new Date("2026-08-03T10:00:00Z"))).toBe(
      "2026-08-02"
    );
  });

  it("pads single-digit months and days", () => {
    setTimezone("UTC");
    expect(getClientToday(new Date("2026-01-05T12:00:00Z"))).toBe(
      "2026-01-05"
    );
  });

  it("defaults to the current instant when no date is passed", () => {
    setTimezone("UTC");
    const before = new Date();
    const result = getClientToday();
    const after = new Date();
    expect(result >= getClientToday(before)).toBe(true);
    expect(result <= getClientToday(after)).toBe(true);
  });
});

describe("isValidDateString", () => {
  it("accepts a well-formed calendar date", () => {
    expect(isValidDateString("2026-08-03")).toBe(true);
  });

  it("accepts the last day of a leap-year February", () => {
    expect(isValidDateString("2024-02-29")).toBe(true);
  });

  it("rejects a non-leap-year February 29th", () => {
    expect(isValidDateString("2026-02-29")).toBe(false);
  });

  it("rejects an out-of-range month", () => {
    expect(isValidDateString("2026-13-01")).toBe(false);
  });

  it("rejects an out-of-range day", () => {
    expect(isValidDateString("2026-04-31")).toBe(false);
  });

  it("rejects malformed shapes", () => {
    expect(isValidDateString("2026-8-3")).toBe(false);
    expect(isValidDateString("08-03-2026")).toBe(false);
    expect(isValidDateString("not-a-date")).toBe(false);
    expect(isValidDateString("")).toBe(false);
  });
});
