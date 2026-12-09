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
  value?: DateTimeRangeValue | undefined;
  defaultValue?: DateTimeRangeValue | undefined;
  onValueChange?: (range: DateTimeRangeValue | undefined) => void;

  // Presets
  presets?: DateTimeRangePresetOption[];
  /** @default true */
  showPresets?: boolean; // Default: true

  // Date constraints
  minDate?: ISODate;
  maxDate?: ISODate;
  disabledDates?: DisabledDates | DisabledDates[];

  // Time constraints (apply to both start and end times)
  minTime?: ISOTime;
  maxTime?: ISOTime;
  /** @default 1 */
  minuteStep?: 1 | 5 | 10 | 15 | 30;

  // Time format
  /** @default "12h" */
  clockFormat?: "12h" | "24h"; // Default: "12h"

  /**
   * Segment order for the date half of each typeable field (default `mdy`).
   * Never inferred from the locale — `08/09` is a different date under each.
   * @default "mdy"
   */
  segmentOrder?: DateSegmentOrder;
  /** @default false */
  showSeconds?: boolean; // Default: false

  // Display
  /** @default 0 */
  weekStartsOn?: WeekStartsOn;

  // Form
  name?: string;

  // State
  /** @default false */
  isDisabled?: boolean;

  // Style
  className?: string;

  /** Height and type size of the field, matching Button's sizes of the same name. Default `md`. @default "md" */
  size?: FieldSize;
  /** @default "end" */
  align?: "start" | "end";

  /** Whether the clear button is shown when a value is present (default: true) @default true */
  clearable?: boolean;
};
