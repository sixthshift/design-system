# Dates and times

How to show a date or time, and which formatter does it. All formatters are in
`@sixthshift/design-system/date-time`.

## Rules

- **Format through `/date-time`**, never `toLocaleDateString`, template
  strings or `new Date()`.
- **Relative when closeness to now matters** (how fresh, how stale); **absolute
  when the moment matters** (a deadline, a meeting, comparing two events).
- **One or the other per place.** "2d ago at 4pm" is noise.
- **Show the year only when it's needed**: when the date isn't this year, or
  when it could be confused.
- **Times are in the person's time zone.** Never UTC on screen.
- **Store instants, format at display time.**
- **Never show a raw ISO string** to people. The pickers exchange ISO strings
  with your code by design; that's for code, not for screens.

## Values

Every date and time component takes and returns ISO 8601 strings; there's no
date library to adopt.

| Type | Shape | Notes |
| --- | --- | --- |
| `ISODate` | `"2026-08-26"` | |
| `ISOTime` | `"09:30"` or `"09:30:00"` | Callbacks always give `HH:MM:SS` |
| `ISOInstant` | `"2026-08-26T00:30:00Z"` | Always UTC; an offset like `+10:00` is accepted and normalised |

The types are template literals, so a literal in the wrong shape fails to
compile (a date and time passed to a `DatePicker`). Values arriving as `string`
from an API are checked at runtime: a time where a date belongs throws rather
than being cut off.

For presets and bounds, `/date-time` has ISO helpers (`todayISO`,
`addDaysISO`, `startOfMonthISO`, `isWeekendISO`, `compareISO` and more), so a
call site never needs Temporal. For arithmetic they don't cover, widen with
`fromISODate`, compute with the exported `Temporal`, and narrow back with
`toISODate`.

## Relative

| Where | Formatter | Gives |
| --- | --- | --- |
| A compact row, scanned (last updated, last seen) | `formatRecency` | `today`, `2d`, `3mo`, `1y` |
| An activity feed or log | `formatRelativeInstant` | `just now`, `5m ago`, `2h ago`, `3d ago`, then a date |
| A sentence or metadata line | `formatRelativeToNow` | `3 hours ago`, `in 2 days`, `just now` |
| A date's day, in words | `formatRelative` | `today`, `yesterday`, `tomorrow`, `3 days ago`, then a date |

Use the compact form where space is tight and many rows repeat it; the worded
forms where it's read once.

## Absolute

| Shows | Formatter | Gives |
| --- | --- | --- |
| A date this year, compact | `formatDateShort` | `Mar 5` |
| A date with its year | `formatDateShortYear` | `Mar 5, 2026` |
| A date on a detail page | `formatDateMedium`, `formatDateMediumYear` | `March 5`, `March 5, 2026` |
| A date in full prose | `formatDateLong` | `Thursday, March 5, 2026` |
| A date in a dense table | `formatDateNumeric` | `3/5` |
| A time | `formatTime` | `4:00 PM` |
| A time, aligned in a column | `formatTimePadded` | `04:00 PM` |
| A time, casually | `formatTimeCompact` | `4pm` |
| An instant, date and time | `formatInstantDateTime` | `Jan 24, 2026, 3:30 PM` |
| A range of dates | `formatDateRange` | `Jan 24 - Feb 2, 2026` |
| A duration | `formatDurationShort` | `6hr`, `1 day` |

The module has more (weekdays, month and year, 24-hour time); its types list
them all.

## Counts and summary lines

In words, not the compact scale: "8 active this week", "3 due today".
