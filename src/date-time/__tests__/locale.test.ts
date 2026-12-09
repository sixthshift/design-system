/**
 * Tests for locale.ts, and for the formatters' `locale` argument.
 */

import { describe, expect, test } from "vitest";
import {
  DEFAULT_LOCALE,
  formatDateNumeric,
  formatDateNumericYear,
  formatDateRange,
  formatDateShortYear,
  formatInstantDateTime,
  formatMonthYear,
  formatTime,
  formatTimePadded,
  formatWeekRange,
  localeConventions,
  parseDate,
  parseInstant,
  parseTime,
} from "../index";

/** `Intl` separates with narrow and thin spaces; compare them as plain ones. */
const plain = (text: string) => text.replace(/\s/g, " ");

describe("localeConventions", () => {
  test("the default locale keeps a 12-hour clock, month-first dates and Sunday-first weeks", () => {
    expect(localeConventions(DEFAULT_LOCALE)).toEqual({ clockFormat: "12h", dateOrder: "mdy", weekStartsOn: 0 });
  });

  test.each([
    ["en-GB", { clockFormat: "24h", dateOrder: "dmy", weekStartsOn: 1 }],
    ["en-AU", { clockFormat: "12h", dateOrder: "dmy", weekStartsOn: 1 }],
    ["de-DE", { clockFormat: "24h", dateOrder: "dmy", weekStartsOn: 1 }],
    ["ja-JP", { clockFormat: "24h", dateOrder: "ymd", weekStartsOn: 0 }],
    ["ar-EG", { weekStartsOn: 6 }],
    ["dv-MV", { weekStartsOn: 5 }],
  ])("%s", (locale, expected) => {
    expect(localeConventions(locale)).toMatchObject(expected);
  });

  test("a language with no region takes its most likely one", () => {
    // `en` alone is most likely en-US; `fr` alone, fr-FR.
    expect(localeConventions("en").weekStartsOn).toBe(0);
    expect(localeConventions("fr").weekStartsOn).toBe(1);
  });

  test("rejects a tag that isn't a locale", () => {
    expect(() => localeConventions("not a locale")).toThrow(RangeError);
  });
});

describe("formatters given a locale", () => {
  const date = parseDate("2025-01-05");

  test("write the date in the locale's order", () => {
    expect(formatDateNumeric(date, "en-GB")).toBe("05/01");
    expect(formatDateNumericYear(date, "en-GB")).toBe("05/01/2025");
    expect(plain(formatDateShortYear(date, "en-GB"))).toBe("5 Jan 2025");
    expect(formatMonthYear(date, "de-DE")).toBe("Januar 2025");
  });

  test("write the time on the locale's clock, padding a 24-hour hour", () => {
    expect(formatTime(parseTime("09:05:00"), "en-GB")).toBe("09:05");
    expect(formatTime(parseTime("21:05:00"), "en-GB")).toBe("21:05");
    expect(plain(formatTime(parseTime("21:05:00"), "en-AU"))).toBe("9:05 pm");
    expect(formatTimePadded(parseTime("09:05:00"), "en-GB")).toBe("09:05");
  });

  test("join an instant's date and time in the locale's style", () => {
    const instant = parseInstant("2026-01-24T15:30:00Z");
    expect(plain(formatInstantDateTime(instant, "UTC", "en-GB"))).toBe("24 Jan 2026, 15:30");
    expect(plain(formatInstantDateTime(instant, "UTC"))).toBe("Jan 24, 2026, 3:30 PM");
  });
});

describe("formatDateRange", () => {
  test.each([
    ["2026-01-24", "2026-01-24", "Jan 24, 2026"],
    ["2026-01-24", "2026-01-25", "Jan 24 – 25, 2026"],
    ["2026-01-24", "2026-02-02", "Jan 24 – Feb 2, 2026"],
    ["2025-12-31", "2026-01-01", "Dec 31, 2025 – Jan 1, 2026"],
  ])("%s to %s reads %s", (from, to, expected) => {
    expect(plain(formatDateRange(parseDate(from), parseDate(to)))).toBe(expected);
  });

  test("follows the locale's order", () => {
    expect(plain(formatDateRange(parseDate("2026-01-24"), parseDate("2026-02-02"), "en-GB"))).toBe("24 Jan – 2 Feb 2026");
  });

  test("formatWeekRange gives the same text", () => {
    const [from, to] = [parseDate("2025-01-12"), parseDate("2025-01-18")];
    expect(formatWeekRange(from, to)).toBe(formatDateRange(from, to));
  });
});
