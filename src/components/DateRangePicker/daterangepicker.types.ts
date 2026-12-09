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
  /** The selected value, when controlled. ISO strings. */
  value?: ISODateRange;
  /** The starting value, when uncontrolled. */
  defaultValue?: ISODateRange;
  /** Called with the range when it changes. */
  onValueChange?: (range: ISODateRange | undefined) => void;

  // Constraints
  /** Earliest selectable date, inclusive. */
  minDate?: ISODate;
  /** Latest selectable date, inclusive. */
  maxDate?: ISODate;
  /** Which dates to refuse. See `DisabledDates`. */
  disabled?: DisabledDates | DisabledDates[];

  // Presets
  /** Shortcuts in the sidebar. Defaults to common ranges such as Last 7 days. */
  presets?: PresetOption[];
  /** Show the presets sidebar. @default true */
  showPresets?: boolean; // Default: true

  // Display
  /** First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. See `LocaleProvider`. */
  weekStartsOn?: WeekStartsOn;

  /**
   * Order of both typeable fields' segments, by default the locale's date
   * order: `mdy` under `en-US`. The app names the locale; the browser's is
   * never read.
   */
  segmentOrder?: DateSegmentOrder;

  // Form
  /** Input name for form submission, posted as `name.from` and `name.to`. */
  name?: string;

  // State
  /** Disable the whole picker. */
  isDisabled?: boolean;

  // Style
  className?: string;

  /** Height and type size of the field, matching Button's sizes of the same name. Default `md`. */
  size?: FieldSize;
  /** Which edge of the field the popup lines up with. */
  align?: "start" | "end";

  /** Whether the clear button is shown when a value is present (default: true) */
  clearable?: boolean;
};
