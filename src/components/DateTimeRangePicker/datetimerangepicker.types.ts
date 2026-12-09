/**
 * DateTimeRangePicker types.
 *
 * Both ends of the range are absolute instants, exchanged as canonical UTC ISO
 * strings (`"2026-08-26T00:30:00Z"`). Date and time constraints are plain dates
 * and wall-clock times, since they describe the picker's grid rather than an
 * absolute moment.
 */

import type { DisabledDates, ISODate, ISOInstantRange, ISOTime, WeekStartsOn } from "../../date-time";
import type { FieldAriaProps, FieldSize } from "../../internal/field";
import type { DateSegmentOrder } from "../DatePicker/datepicker.types";

/**
 * A datetime range.
 *
 * Alias of `ISOInstantRange`, kept under this name because it is the historical
 * public type for this component.
 */
export type DateTimeRangeValue = ISOInstantRange;

export type DateTimeRangePresetOption = {
  label: string;
  /** Called when the picker renders, so relative ranges stay current. */
  value: () => DateTimeRangeValue;
};

export type DateTimeRangePickerProps = FieldAriaProps & {
  // Value (controlled/uncontrolled) - NOW USES INSTANT
  /** The selected value, when controlled. ISO strings. */
  value?: DateTimeRangeValue | undefined;
  /** The starting value, when uncontrolled. */
  defaultValue?: DateTimeRangeValue | undefined;
  /** Called with the range when it changes. */
  onValueChange?: (range: DateTimeRangeValue | undefined) => void;

  // Presets
  /** Shortcuts in the sidebar. */
  presets?: DateTimeRangePresetOption[];
  /** Show the presets sidebar. @default true */
  showPresets?: boolean; // Default: true

  // Date constraints
  /** Earliest selectable date, inclusive. */
  minDate?: ISODate;
  /** Latest selectable date, inclusive. */
  maxDate?: ISODate;
  /** Which dates to refuse. See `DisabledDates`. */
  disabledDates?: DisabledDates | DisabledDates[];

  // Time constraints (apply to both start and end times)
  /** Earliest selectable time of day. */
  minTime?: ISOTime;
  /** Latest selectable time of day. */
  maxTime?: ISOTime;
  /** Minutes between the options in the minute columns. @default 1 */
  minuteStep?: 1 | 5 | 10 | 15 | 30;

  // Time format
  /** 12-hour or 24-hour time, by default the locale's clock: `12h` under `en-US`. See `LocaleProvider`. */
  clockFormat?: "12h" | "24h";

  /**
   * Order of the date half of each typeable field, by default the locale's date
   * order: `mdy` under `en-US`. The app names the locale; the browser's is
   * never read.
   */
  segmentOrder?: DateSegmentOrder;
  /** Show seconds columns and segments. @default false */
  showSeconds?: boolean; // Default: false

  // Display
  /** First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. See `LocaleProvider`. */
  weekStartsOn?: WeekStartsOn;

  // Form
  /** Input name for form submission, posted as `name.from` and `name.to`. */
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
