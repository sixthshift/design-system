"use client";

/**
 * CalendarView — the Temporal-typed calendar grid.
 *
 * Internal. Not reachable through the package's `exports` map: `./calendar`
 * resolves to this directory's `index.ts`, which deliberately does not re-export
 * it. Every picker composes this directly so that values cross the ISO boundary
 * exactly once, at the picker's own edge, rather than being serialised and
 * re-parsed on the way down to the grid.
 *
 * The public, ISO-typed `Calendar` is a thin wrapper in ./Calendar.tsx.
 */

import { useLocale } from "@sixthshift/design-system/locale";
import { cn } from "@sixthshift/design-system/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addDays,
  addMonths,
  endOfWeek,
  formatDateMediumYear,
  formatMonthYear,
  isPlainDate,
  isSameMonth,
  parseDate,
  startOfMonth,
  startOfWeek,
  type Temporal,
  today,
} from "../../date-time";
import { Button } from "../Button";
import { Separator } from "../Separator";
import { getDateSelectionState, isBeforeTemporal, isDateDisabled, isSameDateTemporal, temporalToISO, useCalendarDays } from "./calendar.hooks";
import type { CalendarViewProps, DateRangeValue, DisabledDateMatcher, PresetOption, RangePosition } from "./calendar.types";

/** A Sunday, so day `i` after it is weekday `i` in `weekStartsOn`'s numbering. */
const A_SUNDAY = parseDate("2023-01-01");

/**
 * The column headings, from `weekStartsOn`. English is cut to two letters
 * ("Su", "Mo"), since "Sun" and "Mon" crowd the narrow columns; other languages
 * keep `Intl`'s short names, which are already short or would lose meaning cut.
 */
function getDayLabels(weekStartsOn: number, locale: string): string[] {
  const english = new Intl.Locale(locale).language === "en";
  return Array.from({ length: 7 }, (_, i) => {
    const label = addDays(A_SUNDAY, (weekStartsOn + i) % 7).toLocaleString(locale, { weekday: "short" });
    return english ? label.slice(0, 2) : label;
  });
}

/** Shape only: the colour of each range position is a recipe cell, selected by `data-range`. */
function getRangePositionClasses(rangePosition: RangePosition, isSelected: boolean): string {
  if (!isSelected) return "";

  switch (rangePosition) {
    case "start":
      return "rounded-l-full rounded-r-none";
    case "end":
      return "rounded-r-full rounded-l-none";
    case "middle":
      return "rounded-none";
    case "single":
      return "";
    default:
      return "";
  }
}

export const CalendarView = React.forwardRef<HTMLDivElement, CalendarViewProps>((props, ref) => {
  const {
    mode,
    month,
    onMonthChange,
    minDate,
    maxDate,
    disabled,
    weekStartsOn: weekStartsOnProp,
    autoFocusDay = false,
    showFooter = false,
    showToday = true,
    onApply,
    onCancel,
    className,
  } = props;
  const locale = useLocale();
  const weekStartsOn = weekStartsOnProp ?? locale.weekStartsOn;

  // Get mode-specific props
  const value = "value" in props ? props.value : undefined;
  const onValueChange = "onValueChange" in props ? props.onValueChange : undefined;
  const presets = "presets" in props ? props.presets : undefined;
  const max = mode === "multiple" && "max" in props ? props.max : undefined;

  // Selection handler
  const handleSelect = useCallback(
    (temporalDate: Temporal.PlainDate) => {
      if (!onValueChange) return;

      if (mode === "single") {
        const currentValue = value as Temporal.PlainDate | undefined;
        if (currentValue && isSameDateTemporal(temporalDate, currentValue)) {
          (onValueChange as (date: Temporal.PlainDate | undefined) => void)(undefined);
        } else {
          (onValueChange as (date: Temporal.PlainDate | undefined) => void)(temporalDate);
        }
        return;
      }

      if (mode === "multiple") {
        const currentValue = (value as Temporal.PlainDate[]) || [];
        const existingIndex = currentValue.findIndex((d) => isSameDateTemporal(temporalDate, d));

        if (existingIndex >= 0) {
          (onValueChange as (dates: Temporal.PlainDate[]) => void)(currentValue.filter((_, i) => i !== existingIndex));
        } else if (!max || currentValue.length < max) {
          (onValueChange as (dates: Temporal.PlainDate[]) => void)([...currentValue, temporalDate]);
        }
        return;
      }

      // Range mode
      const currentRange = (value as DateRangeValue) || {
        from: undefined,
        to: undefined,
      };

      if (!currentRange.from) {
        (onValueChange as (range: DateRangeValue | undefined) => void)({ from: temporalDate, to: undefined });
        return;
      }

      if (!currentRange.to) {
        if (isBeforeTemporal(temporalDate, currentRange.from)) {
          (onValueChange as (range: DateRangeValue | undefined) => void)({ from: temporalDate, to: currentRange.from });
        } else {
          (onValueChange as (range: DateRangeValue | undefined) => void)({ from: currentRange.from, to: temporalDate });
        }
        return;
      }

      (onValueChange as (range: DateRangeValue | undefined) => void)({ from: temporalDate, to: undefined });
    },
    [mode, value, onValueChange, max]
  );

  // Today button
  const handleToday = useCallback(() => {
    if (!onValueChange) return;

    const todayDate = today();
    if (mode === "single") {
      (onValueChange as (date: Temporal.PlainDate | undefined) => void)(todayDate);
    } else if (mode === "multiple") {
      const current = (value as Temporal.PlainDate[]) || [];
      if (!current.some((d) => isSameDateTemporal(d, todayDate))) {
        if (!max || current.length < max) {
          (onValueChange as (dates: Temporal.PlainDate[]) => void)([...current, todayDate]);
        }
      }
    }
    onMonthChange(todayDate);
  }, [mode, value, onValueChange, max, onMonthChange]);

  // Preset selection
  const handlePresetClick = useCallback(
    (preset: PresetOption<unknown>) => {
      if (!onValueChange) return;

      if (mode === "single" && isPlainDate(preset.value)) {
        (onValueChange as (date: Temporal.PlainDate | undefined) => void)(preset.value);
      } else if (mode === "range" && typeof preset.value === "object" && preset.value !== null && "from" in preset.value) {
        (onValueChange as (range: DateRangeValue | undefined) => void)(preset.value as DateRangeValue);
      } else if (mode === "multiple" && Array.isArray(preset.value)) {
        (onValueChange as (dates: Temporal.PlainDate[]) => void)(preset.value as Temporal.PlainDate[]);
      }
    },
    [mode, onValueChange]
  );

  // Calendar navigation
  const handlePrevMonth = () => onMonthChange(addMonths(month, -1));
  const handleNextMonth = () => onMonthChange(addMonths(month, 1));

  const days = useCalendarDays(month, weekStartsOn as 0 | 1 | 2 | 3 | 4 | 5 | 6);
  const dayLabels = getDayLabels(weekStartsOn, locale.locale);
  const monthLabel = formatMonthYear(month, locale.locale);

  const handleDayClick = (date: Temporal.PlainDate) => {
    if (!isDateDisabled(date, disabled, minDate, maxDate)) {
      handleSelect(date);
    }
  };

  // ---------------------------------------------------------------------------
  // Roving focus
  //
  // A grid is a single tab stop: exactly one cell carries tabIndex={0} and the
  // arrow keys move between cells. `focusedDate` is null until the user actually
  // navigates, so we never steal focus on mount.
  // ---------------------------------------------------------------------------
  const [focusedDate, setFocusedDate] = useState<Temporal.PlainDate | null>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  // Set while the next focus is the seeded one, not the user's own navigation.
  const seedingFocusRef = useRef(false);

  const firstSelected = useMemo((): Temporal.PlainDate | undefined => {
    if (mode === "single") return isPlainDate(value) ? value : undefined;
    if (mode === "multiple") return (value as Temporal.PlainDate[] | undefined)?.[0];
    return (value as DateRangeValue | undefined)?.from;
  }, [mode, value]);

  const activeDate = useMemo(() => {
    const isUsable = (date: Temporal.PlainDate) =>
      isSameMonth(date, month) && !isDateDisabled(date, disabled as DisabledDateMatcher | DisabledDateMatcher[] | undefined, minDate, maxDate);

    // Prefer where the user last was, then their selection, then today.
    for (const candidate of [focusedDate, firstSelected, today()]) {
      if (candidate && isUsable(candidate)) return candidate;
    }
    // Otherwise the first day of the month that can actually take focus, so the
    // grid never ends up with zero tab stops.
    const first = startOfMonth(month);
    for (let i = 0; i < first.daysInMonth; i++) {
      const candidate = addDays(first, i);
      if (isUsable(candidate)) return candidate;
    }
    return first;
  }, [focusedDate, firstSelected, month, disabled, minDate, maxDate]);

  const moveFocus = useCallback(
    (next: Temporal.PlainDate) => {
      setFocusedDate(next);
      if (!isSameMonth(next, month)) onMonthChange(next);
    },
    [month, onMonthChange]
  );

  const handleGridKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTableElement>) => {
      // Navigate from the cell that actually has focus, not from the derived
      // tab stop — otherwise focusing a day without selecting it would make the
      // arrow keys jump back to today.
      const focusedIso = (event.target as HTMLElement | null)?.closest?.("[data-date]")?.getAttribute("data-date");
      const origin = focusedIso ? parseDate(focusedIso) : activeDate;

      const dayStep: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      const step = dayStep[event.key];

      if (step !== undefined) {
        event.preventDefault();
        moveFocus(addDays(origin, step));
        return;
      }

      switch (event.key) {
        case "Home":
          event.preventDefault();
          moveFocus(startOfWeek(origin, weekStartsOn));
          break;
        case "End":
          event.preventDefault();
          moveFocus(endOfWeek(origin, weekStartsOn));
          break;
        case "PageUp":
          event.preventDefault();
          moveFocus(addMonths(origin, -1));
          break;
        case "PageDown":
          event.preventDefault();
          moveFocus(addMonths(origin, 1));
          break;
        default:
          break;
      }
    },
    [activeDate, moveFocus, weekStartsOn]
  );

  // Follow the roving tabIndex with real DOM focus, but only once the user has
  // started navigating.
  //
  // The seeded focus must not scroll the page. In a picker it lands before
  // floating-ui has placed the portalled popover, while the grid still sits at
  // the top of the document, and the browser would scroll there. Arrow-key
  // focus keeps scrolling, so an inline calendar taller than a short screen
  // still follows the day the user moves to.
  useEffect(() => {
    if (!focusedDate) return;
    const preventScroll = seedingFocusRef.current;
    seedingFocusRef.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${temporalToISO(focusedDate)}"]`)?.focus({ preventScroll });
  }, [focusedDate]);

  // Seed that focus once when the caller asked for it. Deliberately keyed on
  // `autoFocusDay` alone: `activeDate` changes as the user navigates, and
  // re-running then would drag focus back to where it started. A day already
  // focused is left where it is.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (!autoFocusDay || focusedDate) return;
    seedingFocusRef.current = true;
    setFocusedDate(activeDate);
  }, [autoFocusDay]);

  // useCalendarDays always returns 42 days, so this is always 6 rows of 7.
  const weeks = useMemo(() => {
    const chunked: (typeof days)[] = [];
    for (let i = 0; i < days.length; i += 7) chunked.push(days.slice(i, i + 7));
    return chunked;
  }, [days]);

  // Check if a preset is currently active
  const isPresetActive = useCallback(
    (preset: PresetOption<unknown>): boolean => {
      if (mode === "single" && isPlainDate(preset.value)) {
        return isPlainDate(value) && isSameDateTemporal(value, preset.value);
      }
      if (mode === "range" && typeof preset.value === "object" && preset.value !== null && "from" in preset.value) {
        const draft = value as DateRangeValue | undefined;
        const presetVal = preset.value as DateRangeValue;
        const fromMatch = (!draft?.from && !presetVal.from) || (draft?.from && presetVal.from && isSameDateTemporal(draft.from, presetVal.from));
        const toMatch = (!draft?.to && !presetVal.to) || (draft?.to && presetVal.to && isSameDateTemporal(draft.to, presetVal.to));
        return Boolean(fromMatch && toMatch);
      }
      if (mode === "multiple" && Array.isArray(preset.value)) {
        const draft = (value as Temporal.PlainDate[]) || [];
        const presetVal = preset.value as Temporal.PlainDate[];
        return draft.length === presetVal.length && draft.every((d) => presetVal.some((p) => isSameDateTemporal(d, p)));
      }
      return false;
    },
    [mode, value]
  );

  return (
    <div ref={ref} className={cn("calendar flex", className)}>
      {/* Presets Sidebar */}
      {presets && presets.length > 0 && (
        <div className="border-(color:--calendar-border) mr-3 flex flex-col gap-1 border-r pr-3">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className={cn(
                `calendar-preset rounded-md bg-(--calendar-preset-bg) px-3 py-1.5 text-left text-(--calendar-preset-fg) text-sm transition-colors`,
                `focus-visible:focus-ring-inset focus-visible:ring-(color:--calendar-ring) hover:bg-(--calendar-preset-bg-hovered)`
              )}
              data-active={isPresetActive(preset) || undefined}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Calendar */}
      <div className="flex flex-col gap-3">
        {/* Header with navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="focus-visible:focus-ring-flush focus-visible:ring-(color:--calendar-ring) rounded-lg p-2 text-(--calendar-nav-fg) hover:bg-(--calendar-nav-bg-hovered) hover:text-(--calendar-nav-fg-hovered)"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <span className="font-semibold text-sm">{monthLabel}</span>

          <button
            type="button"
            onClick={handleNextMonth}
            className="focus-visible:focus-ring-flush focus-visible:ring-(color:--calendar-ring) rounded-lg p-2 text-(--calendar-nav-fg) hover:bg-(--calendar-nav-bg-hovered) hover:text-(--calendar-nav-fg-hovered)"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Day grid — the ARIA grid pattern on real table semantics, so <tr>/<th>/<td>
            supply row/columnheader/gridcell roles implicitly. One tab stop, arrow-key
            navigation, and aria-selected on the cell (where it is valid) rather than
            on the button (where it is not). */}
        {/* biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the ARIA grid
            pattern is defined on <table>; a date picker is an interactive composite widget,
            not a static table. Unlike the suppression this replaced, nothing here is being
            hidden — the axe checks in the story tests verify the resulting ARIA for real. */}
        <table ref={gridRef} role="grid" aria-label={monthLabel} className="border-separate border-spacing-1" onKeyDown={handleGridKeyDown}>
          <thead>
            <tr>
              {dayLabels.map((label) => (
                <th key={label} scope="col" className="h-10 w-10 font-medium text-(--calendar-weekday-fg) text-sm">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={temporalToISO(week[0]!.date)}>
                {week.map((day) => {
                  const isDisabledDay = isDateDisabled(day.date, disabled as DisabledDateMatcher | DisabledDateMatcher[] | undefined, minDate, maxDate);
                  const selectionState = getDateSelectionState(day.date, mode, value);

                  if (!day.isCurrentMonth) {
                    return <td key={temporalToISO(day.date)} className="h-10 w-10" />;
                  }

                  return (
                    // Biome resolves <td> to role "cell" because it does not track the
                    // ancestor role="grid", under which a <td> is a gridcell and
                    // aria-selected is valid. axe, which does track it, passes.
                    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: <td> in a grid is a gridcell
                    <td key={temporalToISO(day.date)} aria-selected={selectionState.isSelected} className="p-0">
                      <button
                        type="button"
                        data-date={temporalToISO(day.date)}
                        onClick={() => handleDayClick(day.date)}
                        disabled={isDisabledDay}
                        tabIndex={isSameDateTemporal(day.date, activeDate) ? 0 : -1}
                        className={cn(
                          `calendar-day flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-(--calendar-day-bg) text-(--calendar-day-fg) text-sm transition-colors`,
                          `focus-visible:focus-ring-inset focus-visible:ring-(color:--calendar-ring) hover:bg-(--calendar-day-bg-hovered) hover:text-(--calendar-day-fg-hovered)`,
                          day.isToday && !selectionState.isSelected && "ring-(color:--calendar-day-today-ring) font-medium ring-1 ring-inset",
                          isDisabledDay && "cursor-not-allowed opacity-disabled",
                          getRangePositionClasses(selectionState.rangePosition, selectionState.isSelected)
                        )}
                        aria-label={formatDateMediumYear(day.date, locale.locale)}
                        data-range={selectionState.isSelected ? selectionState.rangePosition : undefined}
                      >
                        {day.date.day}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        {showFooter && (
          <>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                {showToday && mode !== "range" && (
                  <Button type="button" variant="ghost" size="sm" onClick={handleToday}>
                    Today
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                {onCancel && (
                  <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
                    Cancel
                  </Button>
                )}
                {onApply && (
                  <Button type="button" variant="solid" intent="brand" size="sm" onClick={onApply}>
                    Apply
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
});
CalendarView.displayName = "CalendarView";
