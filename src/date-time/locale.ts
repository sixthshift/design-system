/**
 * Locale conventions: how a locale writes dates and times.
 *
 * The date and time components never read the runtime locale. A browser's
 * locale is often not its user's (plenty of people outside the US run en-US),
 * and the server that renders the first HTML has a locale of its own, so text
 * derived from it can differ between server and client and fail hydration. An
 * app names its locale instead, once, and everything here derives from that
 * string alone.
 */

import type { WeekStartsOn } from "./boundaries";

/** The locale used when an app names none. */
export const DEFAULT_LOCALE = "en-US";

export type LocaleConventions = {
  /** Whether times read on a 12-hour clock with AM/PM, or a 24-hour one. */
  clockFormat: "12h" | "24h";
  /** The order a numeric date is written in: month-day-year, day-month-year or year-month-day. */
  dateOrder: "mdy" | "dmy" | "ymd";
  /** The first day of the week: 0 is Sunday, 1 Monday, through 6 Saturday. */
  weekStartsOn: WeekStartsOn;
};

/**
 * First day of the week by region, from CLDR's `weekData`; every region not
 * listed starts on Monday.
 *
 * A table rather than `Intl.Locale#getWeekInfo`, which not every browser
 * implements. A server that has it and a browser that doesn't would disagree
 * about the calendar's first column, and the page would fail hydration.
 */
const WEEK_STARTS_ON_BY_REGION: Readonly<Record<string, WeekStartsOn>> = {
  ...regions(
    0,
    "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW"
  ),
  ...regions(5, "MV"),
  ...regions(6, "AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY"),
};

function regions(day: WeekStartsOn, codes: string): Record<string, WeekStartsOn> {
  return Object.fromEntries(codes.split(" ").map((code) => [code, day]));
}

const cache = new Map<string, LocaleConventions>();

/**
 * How `locale` writes dates and times: its clock, its numeric date order and
 * the day its weeks start on.
 *
 * @example
 * localeConventions("en-US") // → { clockFormat: "12h", dateOrder: "mdy", weekStartsOn: 0 }
 * localeConventions("en-GB") // → { clockFormat: "24h", dateOrder: "dmy", weekStartsOn: 1 }
 * localeConventions("ja-JP") // → { clockFormat: "24h", dateOrder: "ymd", weekStartsOn: 0 }
 *
 * @throws RangeError when `locale` is not a valid BCP 47 tag.
 */
export function localeConventions(locale: string): LocaleConventions {
  const cached = cache.get(locale);
  if (cached) return cached;

  const conventions: LocaleConventions = {
    clockFormat: clockFormatOf(locale),
    dateOrder: dateOrderOf(locale),
    weekStartsOn: WEEK_STARTS_ON_BY_REGION[new Intl.Locale(locale).maximize().region ?? ""] ?? 1,
  };
  cache.set(locale, conventions);
  return conventions;
}

function clockFormatOf(locale: string): LocaleConventions["clockFormat"] {
  const { hourCycle } = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions();
  return hourCycle === "h11" || hourCycle === "h12" ? "12h" : "24h";
}

function dateOrderOf(locale: string): LocaleConventions["dateOrder"] {
  const order = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC" })
    .formatToParts(0)
    .flatMap((part) => (part.type === "year" || part.type === "month" || part.type === "day" ? [part.type[0]] : []))
    .join("");
  // A locale whose order is none of the three (none ship today) falls back to the default's.
  return order === "dmy" || order === "ymd" ? order : "mdy";
}
