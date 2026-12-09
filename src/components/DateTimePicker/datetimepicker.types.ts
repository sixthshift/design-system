/**
 * DateTimePicker types.
 *
 * The value is an absolute instant, exchanged as a canonical UTC ISO string
 * (`"2026-08-26T00:30:00Z"`). Input written with a numeric offset is accepted and
 * normalised to the `Z` form, so one instant always has one representation.
 *
 * Date and time constraints are plain dates and wall-clock times, since they
 * describe the picker's grid rather than an absolute moment.
 */

import type { DisabledDates, ISODate, ISOInstant, ISOTime, WeekStartsOn } from "../../date-time";
import type { FieldAriaProps, FieldSize } from "../../internal/field";
import type { DateSegmentOrder } from "../DatePicker/datepicker.types";

export type DateTimePickerProps = FieldAriaProps & {
  // Value (controlled/uncontrolled) — an absolute instant, in UTC
  /** The selected value, when controlled. ISO strings. */
  value?: ISOInstant | undefined;
  /** The starting value, when uncontrolled. */
  defaultValue?: ISOInstant | undefined;
  /** Called with a canonical UTC instant string, or undefined when cleared. */
  onValueChange?: (instant: ISOInstant | undefined) => void;

  // Date constraints
  /** Earliest selectable date, inclusive. */
  minDate?: ISODate;
  /** Latest selectable date, inclusive. */
  maxDate?: ISODate;
  /** Which dates to refuse. See `DisabledDates`. */
  disabledDates?: DisabledDates | DisabledDates[];

  // Time constraints
  /** Earliest selectable time of day. */
  minTime?: ISOTime;
  /** Latest selectable time of day. */
  maxTime?: ISOTime;
  /** Minutes between the options in the minute column. @default 1 */
  minuteStep?: 1 | 5 | 10 | 15 | 30;

  // Time format
  /** 12-hour or 24-hour time, by default the locale's clock: `12h` under `en-US`. See `LocaleProvider`. */
  clockFormat?: "12h" | "24h";
  /** Show a seconds column and segment. @default false */
  showSeconds?: boolean; // Default: false

  // Display
  /** First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. See `LocaleProvider`. */
  weekStartsOn?: WeekStartsOn;

  /**
   * Order of the date half of the typeable field, by default the locale's date
   * order: `mdy` under `en-US`. The app names the locale; the browser's is
   * never read.
   */
  segmentOrder?: DateSegmentOrder;

  // Form
  /** Input name for form submission. */
  name?: string;

  // State
  /** Disable the whole picker. @default false */
  isDisabled?: boolean;

  // Style
  className?: string;

  /** Height and type size of the field, matching Button's sizes of the same name. Default `md`. @default "md" */
  size?: FieldSize;
  /** Which edge of the field the popup lines up with. @default "end" */
  align?: "start" | "end";

  /** Whether the clear button is shown when a value is present (default: true) @default true */
  clearable?: boolean;
};
