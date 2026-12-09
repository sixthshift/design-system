"use client";

import * as React from "react";
import { useMemo } from "react";
import { addDaysISO, startOfMonthISO, todayISO } from "../../date-time";

import { DatePicker } from "../DatePicker";
import type { DatePickerRangeProps } from "../DatePicker/datepicker.types";
import type { DateRangePickerProps, PresetOption } from "./daterangepicker.types";

/**
 * Default preset ranges for DateRangePicker
 * Computed fresh on each render to ensure "today" is always current
 */
function getDefaultPresets(): PresetOption[] {
  return [
    {
      label: "Today",
      value: () => {
        const t = todayISO();
        return { from: t, to: t };
      },
    },
    {
      label: "Yesterday",
      value: () => {
        const yesterday = addDaysISO(todayISO(), -1);
        return { from: yesterday, to: yesterday };
      },
    },
    {
      label: "Last 7 days",
      value: () => {
        const t = todayISO();
        return { from: addDaysISO(t, -6), to: t };
      },
    },
    {
      label: "Last 30 days",
      value: () => {
        const t = todayISO();
        return { from: addDaysISO(t, -29), to: t };
      },
    },
    {
      label: "This month",
      value: () => {
        const t = todayISO();
        return { from: startOfMonthISO(t), to: t };
      },
    },
    {
      label: "Last month",
      value: () => {
        const lastDayLastMonth = addDaysISO(startOfMonthISO(todayISO()), -1);
        return { from: startOfMonthISO(lastDayLastMonth), to: lastDayLastMonth };
      },
    },
  ];
}

/**
 * DateRangePicker - A specialized date range picker component
 *
 * Wraps `DatePicker` with `mode="range"` and adds common range presets
 * ("Today", "Last 7 days", "This month", …). Anything `DatePicker` does in
 * range mode — two typeable fields, draft/commit via Apply/Cancel, keyboard
 * navigation, form submission via hidden `name.from`/`name.to` inputs — carries
 * over unchanged.
 *
 * Range mode renders the two ends as separate segmented fields rather than one
 * field holding both: each end is typed and cleared on its own, and the shared
 * popover anchors to whichever half you are editing.
 *
 * The value is an `ISODateRange` (`{ from?: ISODate, to?: ISODate }`), both
 * ends canonical ISO 8601 date strings ("2026-08-26"). Supports controlled
 * (`value`/`onValueChange`) and uncontrolled (`defaultValue`) use.
 *
 * `presets` (a `PresetOption[]` whose `value` is a zero-arg function) replaces
 * the built-in list; the function form lets relative ranges like "Last 7 days"
 * compute from the current date on every render rather than being frozen when
 * the preset list is defined. Set `showPresets={false}` to hide the sidebar
 * entirely. `minDate`/`maxDate`/`disabled` bound and exclude dates exactly as
 * in `DatePicker`.
 *
 * @keyboard
 * - Digits type into the focused segment and roll on to the next; `/`, `-` or `.` moves on early.
 * - ArrowLeft / ArrowRight: move between segments.
 * - ArrowUp / ArrowDown: step the focused segment (from today when empty).
 * - Backspace: remove one digit; on an empty segment, step back to the previous one.
 * - Alt+ArrowDown: open the popup and move focus into it.
 * - Enter: apply what's open.
 * - Escape: close the popup.
 */
export const DateRangePicker = React.forwardRef<HTMLDivElement, DateRangePickerProps>((props, ref) => {
  const {
    value,
    defaultValue,
    onValueChange,
    minDate,
    maxDate,
    disabled,
    presets: customPresets,
    showPresets = true,
    weekStartsOn,
    segmentOrder,
    name,
    isDisabled,
    id,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    "aria-required": ariaRequired,
    className,
    size,
    align,
    clearable,
  } = props;

  // Compute presets on each render to ensure they're always current
  // Convert PresetOption[] (with value functions) to DatePicker's PresetOption format
  const datePickerPresets = useMemo(() => {
    if (!showPresets) {
      return undefined;
    }

    const presetsToUse = customPresets || getDefaultPresets();

    return presetsToUse.map((preset) => ({
      label: preset.label,
      value: preset.value(), // Call the function to get the actual value
    }));
  }, [customPresets, showPresets]);

  // Build props for DatePicker (only include defined values)
  const datePickerProps: Record<string, unknown> = {
    mode: "range",
    ...(value !== undefined && { value }),
    ...(defaultValue !== undefined && { defaultValue }),
    ...(onValueChange !== undefined && { onValueChange }),
    ...(minDate && { minDate }),
    ...(maxDate && { maxDate }),
    ...(disabled && { disabled }),
    ...(datePickerPresets && { presets: datePickerPresets }),
    ...(weekStartsOn !== undefined && { weekStartsOn }),
    ...(segmentOrder !== undefined && { segmentOrder }),
    ...(name && { name }),
    ...(isDisabled && { isDisabled }),
    ...(id !== undefined && { id }),
    ...(ariaLabelledBy !== undefined && { "aria-labelledby": ariaLabelledBy }),
    ...(ariaDescribedBy !== undefined && { "aria-describedby": ariaDescribedBy }),
    ...(ariaInvalid !== undefined && { "aria-invalid": ariaInvalid }),
    ...(ariaRequired !== undefined && { "aria-required": ariaRequired }),
    ...(className && { className }),
    ...(size && { size }),
    ...(align && { align }),
    ...(clearable !== undefined && { clearable }),
  };

  return <DatePicker ref={ref} {...(datePickerProps as DatePickerRangeProps)} />;
});
DateRangePicker.displayName = "DateRangePicker";
