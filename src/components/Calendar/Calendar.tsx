"use client";

import * as React from "react";
import { useCallback, useMemo } from "react";
import {
  adaptDisabledDates,
  fromISODate,
  fromISODateOrUndefined,
  fromISODateRange,
  type ISODate,
  type ISODateRange,
  type Temporal,
  toISODate,
  toISODateOrUndefined,
  toISODateRange,
} from "../../date-time";
import { CalendarView } from "./CalendarView";
import type { CalendarProps, CalendarViewProps, DateRangeValue, PresetOption } from "./calendar.types";

export type { CalendarProps };

/**
 * Inline month grid for picking one date, a range, or several dates — the
 * building block `DatePicker` puts behind a popover trigger. Reach for
 * `Calendar` directly when the grid should be always visible rather than
 * opened on demand.
 *
 * `mode` (`"single" | "range" | "multiple"`) decides the shape of `value` and
 * `onValueChange`: an `ISODate` string, an `ISODateRange` (`{ from?, to? }`), or an
 * `ISODate[]` respectively. There is no uncontrolled form — `value` and
 * `onValueChange` are both required, so the caller always owns the selection.
 *
 * `minDate`/`maxDate` bound the selectable range inclusively; `disabled` takes
 * a single date, a list, or a declarative matcher (before/after/range/weekday)
 * or predicate — see `DisabledDates`. Day cells form a roving-tabindex grid:
 * arrow keys move by day, Home/End jump to the start/end of the week, and
 * PageUp/PageDown request a month change.
 *
 * A thin adapter over {@link CalendarView}: it parses incoming ISO strings and
 * serialises outgoing selections. All the behaviour lives in CalendarView.
 *
 * Every conversion is memoised on the string it came from, and every handler is
 * stable. Temporal objects have no value identity — `PlainDate.from("2026-08-26")`
 * is never `===` another PlainDate for the same day — and CalendarView keys
 * `useMemo`/`useCallback` on these values directly, so converting unmemoised
 * would invalidate the whole grid on every render.
 *
 * Props are read with `"key" in props` rather than destructured per mode,
 * because every hook here has to run unconditionally.
 *
 * @keyboard
 * - One tab stop in the grid: the selected day, else today.
 * - ArrowLeft / ArrowRight: a day. ArrowUp / ArrowDown: a week.
 * - Home / End: start / end of the week. PageUp / PageDown: previous / next month.
 * - Enter or Space: select the focused day.
 */
export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>((props, ref) => {
  const { mode, month, onMonthChange, minDate, maxDate, disabled, weekStartsOn, showFooter, showToday, onApply, onCancel, className } = props;

  const value = "value" in props ? props.value : undefined;
  const onValueChange = "onValueChange" in props ? props.onValueChange : undefined;
  const presets = "presets" in props ? props.presets : undefined;
  const max = mode === "multiple" && "max" in props ? props.max : undefined;

  // ---------------------------------------------------------------------------
  // Inbound: ISO strings -> Temporal, each keyed on the string it derives from.
  // ---------------------------------------------------------------------------

  const temporalMonth = useMemo(() => fromISODate(month), [month]);
  const temporalMinDate = useMemo(() => fromISODateOrUndefined(minDate), [minDate]);
  const temporalMaxDate = useMemo(() => fromISODateOrUndefined(maxDate), [maxDate]);
  const temporalDisabled = useMemo(() => adaptDisabledDates(disabled), [disabled]);

  const temporalValue = useMemo(() => {
    if (mode === "single") return fromISODateOrUndefined(value as ISODate | undefined);
    if (mode === "multiple") return ((value as ISODate[] | undefined) ?? []).map(fromISODate);
    return fromISODateRange(value as ISODateRange | undefined);
  }, [mode, value]);

  const temporalPresets = useMemo(() => {
    if (!presets) return undefined;
    if (mode === "single") {
      return (presets as PresetOption<ISODate>[]).map((preset) => ({ label: preset.label, value: fromISODate(preset.value) }));
    }
    if (mode === "multiple") {
      return (presets as PresetOption<ISODate[]>[]).map((preset) => ({ label: preset.label, value: preset.value.map(fromISODate) }));
    }
    return (presets as PresetOption<ISODateRange>[]).map((preset) => ({
      label: preset.label,
      value: fromISODateRange(preset.value) ?? { from: undefined, to: undefined },
    }));
  }, [mode, presets]);

  // ---------------------------------------------------------------------------
  // Outbound: Temporal -> ISO strings.
  // ---------------------------------------------------------------------------

  const handleMonthChange = useCallback((next: Temporal.PlainDate) => onMonthChange(toISODate(next)), [onMonthChange]);

  const handleSelect = useCallback(
    (next: Temporal.PlainDate | Temporal.PlainDate[] | DateRangeValue | undefined) => {
      if (!onValueChange) return;

      if (mode === "single") {
        (onValueChange as (date: ISODate | undefined) => void)(toISODateOrUndefined(next as Temporal.PlainDate | undefined));
        return;
      }

      if (mode === "multiple") {
        (onValueChange as (dates: ISODate[]) => void)(((next as Temporal.PlainDate[] | undefined) ?? []).map(toISODate));
        return;
      }

      (onValueChange as (range: ISODateRange | undefined) => void)(toISODateRange(next as DateRangeValue | undefined));
    },
    [mode, onValueChange]
  );

  // One cast, at the single point where the two discriminated unions meet: the
  // mode discriminant and its matching value/onValueChange/presets have all been
  // converted in step above, but TypeScript cannot follow that across the
  // separate useMemo calls.
  const viewProps = {
    mode,
    month: temporalMonth,
    onMonthChange: handleMonthChange,
    minDate: temporalMinDate,
    maxDate: temporalMaxDate,
    disabled: temporalDisabled,
    weekStartsOn,
    showFooter,
    showToday,
    onApply,
    onCancel,
    className,
    max,
    value: temporalValue,
    onValueChange: handleSelect,
    presets: temporalPresets,
  } as unknown as CalendarViewProps;

  return <CalendarView ref={ref} {...viewProps} />;
});
Calendar.displayName = "Calendar";
