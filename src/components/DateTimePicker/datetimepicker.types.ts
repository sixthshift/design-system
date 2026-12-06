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
  value?: ISOInstant | undefined;
  defaultValue?: ISOInstant | undefined;
  /** Called with a canonical UTC instant string, or undefined when cleared. */
  onValueChange?: (instant: ISOInstant | undefined) => void;

  // Date constraints
  minDate?: ISODate;
  maxDate?: ISODate;
  disabledDates?: DisabledDates | DisabledDates[];

  // Time constraints
  minTime?: ISOTime;
  maxTime?: ISOTime;
  minuteStep?: 1 | 5 | 10 | 15 | 30;

  // Time format
  clockFormat?: "12h" | "24h"; // Default: "12h"
  showSeconds?: boolean; // Default: false

  // Display
  weekStartsOn?: WeekStartsOn;

  /**
   * Segment order for the date half of the typeable field (default `mdy`).
   * Never inferred from the locale — `08/09` is a different date under each.
   */
  segmentOrder?: DateSegmentOrder;

  // Form
  name?: string;

  // State
  isDisabled?: boolean;

  // Style
  className?: string;

  /** Height and type size of the field, matching Button's sizes of the same name. Default `md`. */
  size?: FieldSize;
  align?: "start" | "end";

  /** Whether the clear button is shown when a value is present (default: true) */
  clearable?: boolean;
};
