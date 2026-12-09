/**
 * DatePicker types.
 *
 * All date values at the public boundary are canonical ISO 8601 strings
 * (`"2026-08-26"`). Temporal is an implementation detail of the calendar grid;
 * the `*Internal` types below describe that layer and are not exported from
 * `./index.ts`.
 */

import type { DisabledDates, ISODate, ISODateRange, Temporal, TemporalDisabledMatcher, WeekStartsOn } from "../../date-time";
import type { FieldAriaProps, FieldSize } from "../../internal/field";
import type { PresetOption as CalendarPresetOption } from "../Calendar/calendar.types";

// =============================================================================
// Value Types
// =============================================================================

/**
 * Selection mode for the DatePicker
 */
export type DatePickerMode = "single" | "range" | "multiple";

/**
 * Which order the typeable segments read in.
 *
 * Never inferred from the browser's locale: `08/09` is a different date under
 * `mdy` than under `dmy`, and a browser's locale is often not its user's. The
 * default comes from the locale the app names in `LocaleProvider` (`mdy` under
 * the default `en-US`).
 */
export type DateSegmentOrder = "mdy" | "dmy" | "ymd";

// =============================================================================
// Internal (Temporal) types
// =============================================================================

/**
 * Date range value in Temporal terms, used by `datepicker.hooks`.
 *
 * The public equivalent is `ISODateRange`.
 */
export type DateRangeValue = {
  from: Temporal.PlainDate | undefined;
  to: Temporal.PlainDate | undefined;
};

/**
 * Temporal-shaped disabled matchers, produced from the public
 * {@link DisabledDates} by `adaptDisabledDates`.
 */
export type DisabledDateMatcher = TemporalDisabledMatcher;

// =============================================================================
// Props (discriminated union by mode)
// =============================================================================

type DatePickerBaseProps = FieldAriaProps & {
  /** First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. See `LocaleProvider`. */
  weekStartsOn?: WeekStartsOn;

  /** Earliest selectable date, inclusive */
  minDate?: ISODate;

  /** Latest selectable date, inclusive */
  maxDate?: ISODate;

  /** Which dates to refuse. See `DisabledDates`. */
  disabled?: DisabledDates | DisabledDates[];

  /**
   * Placeholder for the read-only text trigger, which only `multiple` mode
   * still uses. `single` and `range` are typeable fields whose segments show
   * their own placeholders (`mm/dd/yyyy`).
   * @default "Select date"
   */
  placeholder?: string;

  /** Input name for form submission */
  name?: string;

  /** Whether the picker is disabled @default false */
  isDisabled?: boolean;

  /** Classes for the outermost element — width goes here. */
  className?: string;

  /** Height and type size of the field, matching Button's sizes of the same name. Default `md`. @default "md" */
  size?: FieldSize;

  /** Horizontal alignment of the popup calendar @default "end" */
  align?: "start" | "end";

  /** Whether the clear button is shown when a value is present (default: true) @default true */
  clearable?: boolean;

  /**
   * Order of the typeable field's segments, by default the locale's date order:
   * `mdy` under `en-US`. See {@link DateSegmentOrder}.
   */
  segmentOrder?: DateSegmentOrder;
};

export type DatePickerSingleProps = DatePickerBaseProps & {
  /** Pick one date, a range, or several dates. @default "single" */
  mode?: "single";
  /** Controlled value */
  value?: ISODate | undefined;
  /** Default value for uncontrolled mode */
  defaultValue?: ISODate | undefined;
  /** Called when date changes */
  onValueChange?: (date: ISODate | undefined) => void;
  /** Preset options (shown in left sidebar) */
  presets?: CalendarPresetOption<ISODate>[];
};

export type DatePickerRangeProps = DatePickerBaseProps & {
  /** Pick one date, a range, or several dates. */
  mode: "range";
  /** Controlled value */
  value?: ISODateRange | undefined;
  /** Default value for uncontrolled mode */
  defaultValue?: ISODateRange | undefined;
  /** Called when range changes */
  onValueChange?: (range: ISODateRange | undefined) => void;
  /** Preset options (shown in left sidebar) */
  presets?: CalendarPresetOption<ISODateRange>[];
};

export type DatePickerMultipleProps = DatePickerBaseProps & {
  /** Pick one date, a range, or several dates. */
  mode: "multiple";
  /** Controlled value (array of dates) */
  value?: ISODate[] | undefined;
  /** Default value for uncontrolled mode */
  defaultValue?: ISODate[] | undefined;
  /** Called when selection changes */
  onValueChange?: (dates: ISODate[]) => void;
  /** Maximum number of dates that can be selected */
  max?: number | undefined;
  /** Preset options (shown in left sidebar) */
  presets?: CalendarPresetOption<ISODate[]>[];
};

/**
 * DatePicker props - discriminated union based on mode
 */
export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps | DatePickerMultipleProps;

// =============================================================================
// Internal Types
// =============================================================================

/**
 * Position of a date within a range selection
 */
export type RangePosition = "start" | "middle" | "end" | "single" | "none";

/**
 * Selection state for a date cell
 */
export type DateSelectionState = {
  isSelected: boolean;
  rangePosition: RangePosition;
};
