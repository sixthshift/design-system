/**
 * DateRangePicker types.
 *
 * All values at the public boundary are canonical ISO 8601 date strings
 * (`"2026-08-26"`).
 */

import type { DisabledDates, ISODate, ISODateRange, WeekStartsOn } from "../../date-time";
import type { FieldAriaProps, FieldSize } from "../../internal/field";
import type { DateSegmentOrder } from "../DatePicker/datepicker.types";

/**
 * A preset range.
 *
 * The value is a function so that relative ranges ("Last 7 days") are computed
 * when the picker renders rather than when the preset list is defined.
 */
export type PresetOption = {
  label: string;
  value: () => ISODateRange;
};

export type DateRangePickerProps = FieldAriaProps & {
  // Value (controlled/uncontrolled)
  value?: ISODateRange;
  defaultValue?: ISODateRange;
  onValueChange?: (range: ISODateRange | undefined) => void;

  // Constraints
  minDate?: ISODate;
  maxDate?: ISODate;
  disabled?: DisabledDates | DisabledDates[];

  // Presets
  presets?: PresetOption[];
  /** @default true */
  showPresets?: boolean; // Default: true

  // Display
  weekStartsOn?: WeekStartsOn;

  /**
   * Segment order for both typeable fields (default `mdy`). Never inferred from
   * the locale — `08/09` is a different date under each.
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
