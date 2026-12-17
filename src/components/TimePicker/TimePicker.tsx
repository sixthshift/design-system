"use client";

import { autoUpdate, FloatingPortal, flip, offset, shift, useClick, useDismiss, useFloating, useInteractions } from "@floating-ui/react";
import { useControllableState } from "@sixthshift/design-system/hooks";
import { useLocale } from "@sixthshift/design-system/locale";
import { cn } from "@sixthshift/design-system/utils";
import { Clock } from "lucide-react";
import * as React from "react";
import { useCallback, useId, useMemo, useState } from "react";
import { fromISOTime, fromISOTimeOrUndefined, type Temporal, toISOTimeOrUndefined } from "../../date-time";
import { PickerField } from "../../internal";
import { closestBrand } from "../../internal/brandScope";
import { useEscapeLayer } from "../../internal/escapeLayers";
import { isAriaInvalid, isAriaTrue } from "../../internal/field";
import { Button } from "../Button";
import { Separator } from "../Separator";
import { PeriodSelector } from "./PeriodSelector";
import { TimeColumn } from "./TimeColumn";
import { TimeSegments } from "./TimeSegments";
import {
  generateHours,
  generateMinutes,
  generateSeconds,
  getCurrentTime,
  isTimeDisabled,
  parsedToTemporal,
  temporalTimeToISO,
  temporalToParsed,
  to12Hour,
  to24Hour,
} from "./timepicker.hooks";
import type { ParsedTime, TimePeriod, TimePickerProps, TimePresetOption } from "./timepicker.types";

export type { TimePickerProps };

/**
 * A typeable time field and a popover of scrollable hour/minute(/second)
 * columns, as one control. The value is an `ISOTime` string — `"09:30"` and
 * `"09:30:00"` are both accepted as input, and `onValueChange` always emits the
 * canonical `HH:MM:SS` form regardless of `format`. There is no timezone
 * conversion: the value is a plain time, not an instant.
 *
 * The field is spinbutton segments rather than a text box, and is built to be
 * typed straight through: `0230p` is half past two in the afternoon, `345` in a
 * 24-hour field is 03:45 (there is no 30th hour, so the digit rolls into the
 * minute). `a`/`p` set the meridiem, arrows step any segment, `Alt+ArrowDown`
 * opens the columns and moves focus to the hour, and `Enter` is Apply. See
 * `SegmentedField` for the full keyboard model. `minuteStep` sets the column's
 * increment and deliberately does not constrain typing.
 *
 * Typing and picking move one value: the segments show the draft while the
 * popover is open and the committed value while it is closed. A partial time is
 * never reported — clearing a segment reports `undefined`.
 *
 * Supports both controlled (`value`/`onValueChange`) and uncontrolled
 * (`defaultValue`) use. Opening the popover seeds the draft columns from the
 * committed value (or the current time, if none); scrolling the columns only
 * updates the draft, and the footer's Apply commits it and closes, Cancel
 * discards it. A "Now" button resets the draft to the current time without
 * closing the popover.
 *
 * `format` (`"HH:mm" | "HH:mm:ss"`) shows or hides the seconds column;
 * `clockFormat` (`"12h" | "24h"`) shows or hides the AM/PM selector.
 * `minTime`/`maxTime` bound the selectable time inclusively — Apply is a
 * no-op while the draft falls outside them. `minuteStep` controls the minute
 * column's increment. `presets` renders a sidebar of quick picks.
 *
 * Inside a `FormField` it is wired like any other field: `id` and
 * `aria-labelledby` land on the segment group, and `aria-invalid={true}` draws the
 * danger border.
 *
 * @keyboard
 * - Digits type into the focused segment and roll on to the next; `/`, `-` or `.` moves on early.
 * - ArrowLeft / ArrowRight: move between segments.
 * - Backspace: remove one digit; on an empty segment, step back to the previous one.
 * - Alt+ArrowDown: open the popup and move focus into it.
 * - Enter: apply what's open.
 * - Escape: close the popup.
 * - ArrowUp / ArrowDown on AM/PM: switch it.
 */
export const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>((props, ref) => {
  const {
    value,
    defaultValue,
    onValueChange,
    format = "HH:mm",
    clockFormat: clockFormatProp,
    minuteStep = 1,
    minTime,
    maxTime,
    presets,
    name,
    isDisabled = false,
    id: idProp,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid,
    "aria-required": ariaRequired,
    className,
    size = "md",
  } = props;
  const locale = useLocale();
  const clockFormat = clockFormatProp ?? locale.clockFormat;

  const isInvalid = isAriaInvalid(ariaInvalid);
  const isRequired = isAriaTrue(ariaRequired);

  // Open state
  const [open, setOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // The ISO boundary.
  //
  // Props arrive as ISO time strings and onValueChange emits the canonical
  // `HH:MM:SS` form; everything below works in Temporal.PlainTime as before.
  // Each conversion is memoised on its source string, so the Temporal values
  // handed to the hooks below stay referentially stable across renders.
  // ---------------------------------------------------------------------------

  const temporalValue = useMemo(() => fromISOTimeOrUndefined(value), [value]);
  const temporalDefaultValue = useMemo(() => fromISOTimeOrUndefined(defaultValue), [defaultValue]);
  const temporalMinTime = useMemo(() => fromISOTimeOrUndefined(minTime), [minTime]);
  const temporalMaxTime = useMemo(() => fromISOTimeOrUndefined(maxTime), [maxTime]);

  const handleChange = useCallback((next: Temporal.PlainTime | undefined) => onValueChange?.(toISOTimeOrUndefined(next)), [onValueChange]);

  // Controllable value state (external/committed value)
  const [committedValue, setCommittedValue] = useControllableState<Temporal.PlainTime | undefined>({
    value: temporalValue,
    defaultValue: temporalDefaultValue,
    onChange: handleChange,
  });

  // Parse committed value
  const parsedCommitted = committedValue ? temporalToParsed(committedValue) : undefined;

  // Draft state (internal while popup is open)
  const [draftHour, setDraftHour] = useState<number>(parsedCommitted?.hour ?? 12);
  const [draftMinute, setDraftMinute] = useState<number>(parsedCommitted?.minute ?? 0);
  const [draftSecond, setDraftSecond] = useState<number>(parsedCommitted?.second ?? 0);
  const [draftPeriod, setDraftPeriod] = useState<TimePeriod>(() => {
    if (parsedCommitted) {
      return to12Hour(parsedCommitted.hour).period;
    }
    return "AM";
  });

  // Whether the hour column should take focus when the popover mounts — true
  // only when it was opened from the keyboard. See `openWithColumnFocus`.
  const [autoFocusHour, setAutoFocusHour] = useState(false);
  // The draft is three numbers, so it cannot represent "no time". This does:
  // clearing a segment while the popover is open has to stick rather than being
  // instantly resynced back from the draft.
  const [draftCleared, setDraftCleared] = useState(false);

  // Sync draft when popup opens
  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!newOpen) setAutoFocusHour(false);
      if (newOpen) {
        setDraftCleared(false);
        if (committedValue) {
          const parsed = temporalToParsed(committedValue);
          setDraftHour(clockFormat === "12h" ? to12Hour(parsed.hour).hour12 : parsed.hour);
          setDraftMinute(parsed.minute);
          setDraftSecond(parsed.second);
          setDraftPeriod(to12Hour(parsed.hour).period);
        } else {
          // Default to current time
          const now = getCurrentTime();
          const currentHour = now.hour;
          setDraftHour(clockFormat === "12h" ? to12Hour(currentHour).hour12 : currentHour);
          setDraftMinute(now.minute);
          setDraftSecond(now.second);
          setDraftPeriod(to12Hour(currentHour).period);
        }
      }
      setOpen(newOpen);
    },
    [committedValue, clockFormat]
  );

  // Get the current draft as a parsed time (24-hour)
  const getDraftTime = useCallback((): ParsedTime => {
    const hour24 = clockFormat === "12h" ? to24Hour(draftHour, draftPeriod) : draftHour;
    return {
      hour: hour24,
      minute: draftMinute,
      second: draftSecond,
    };
  }, [clockFormat, draftHour, draftMinute, draftSecond, draftPeriod]);

  // Apply changes
  const handleApply = useCallback(() => {
    if (draftCleared) {
      setCommittedValue(undefined);
      setOpen(false);
      return;
    }
    const parsed = getDraftTime();
    const temporalTime = parsedToTemporal(parsed);

    // Check if disabled
    if (isTimeDisabled(temporalTime, temporalMinTime, temporalMaxTime)) {
      return;
    }

    setCommittedValue(temporalTime);
    setOpen(false);
  }, [draftCleared, getDraftTime, temporalMinTime, temporalMaxTime, setCommittedValue]);

  // Cancel changes
  const handleCancel = useCallback(() => {
    setOpen(false);
  }, []);

  // Clear value
  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setCommittedValue(undefined);
    },
    [setCommittedValue]
  );

  // Now button
  const handleNow = useCallback(() => {
    const now = getCurrentTime();
    const currentHour = now.hour;
    setDraftHour(clockFormat === "12h" ? to12Hour(currentHour).hour12 : currentHour);
    setDraftMinute(now.minute);
    setDraftSecond(now.second);
    setDraftPeriod(to12Hour(currentHour).period);
  }, [clockFormat]);

  // Preset selection
  const handlePresetClick = useCallback(
    (preset: TimePresetOption) => {
      const parsed = temporalToParsed(fromISOTime(preset.value));
      setDraftHour(clockFormat === "12h" ? to12Hour(parsed.hour).hour12 : parsed.hour);
      setDraftMinute(parsed.minute);
      setDraftSecond(parsed.second);
      setDraftPeriod(to12Hour(parsed.hour).period);
    },
    [clockFormat]
  );

  // Check if a preset is currently active
  const isPresetActive = useCallback(
    (preset: TimePresetOption): boolean => {
      const draftTime = getDraftTime();
      const presetParsed = temporalToParsed(fromISOTime(preset.value));

      return (
        draftTime.hour === presetParsed.hour && draftTime.minute === presetParsed.minute && (format === "HH:mm" || draftTime.second === presetParsed.second)
      );
    },
    [getDraftTime, format]
  );

  // Floating UI setup
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: handleOpenChange,
    placement: "bottom-end",
    middleware: [offset(8), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);

  // While open, an Escape press closes this picker's popover and must not
  // also close a Modal/Sheet it is rendered inside.
  useEscapeLayer(open);
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss]);

  // IDs for accessibility
  const id = useId();
  const contentId = `timepicker-content-${id}`;
  const inputId = idProp ?? `timepicker-input-${id}`;

  // Display value
  const hasValue = Boolean(committedValue);

  // ---------------------------------------------------------------------------
  // The typeable field.
  //
  // One value, two ways to move it: the segments show the draft while the
  // popover is open and the committed value while it is closed, so typing a time
  // moves the columns and scrolling a column shows up in the segments. The
  // commit contract stays single — open means Apply/Cancel owns it, closed means
  // a complete time commits as soon as it is complete.
  // ---------------------------------------------------------------------------

  const draftTime = parsedToTemporal(getDraftTime());
  const segmentValue = open ? (draftCleared ? undefined : draftTime) : committedValue;

  // A typed time can fall outside `minTime`/`maxTime`, which the columns would
  // refuse. The field says so rather than silently clamping. See DatePicker.
  const outOfBounds = segmentValue !== undefined && isTimeDisabled(segmentValue, temporalMinTime, temporalMaxTime);

  const handleSegmentsChange = useCallback(
    (time: Temporal.PlainTime | undefined) => {
      if (!open) {
        setCommittedValue(time);
        return;
      }
      if (!time) {
        setDraftCleared(true);
        return;
      }
      setDraftCleared(false);
      setDraftHour(clockFormat === "12h" ? to12Hour(time.hour).hour12 : time.hour);
      setDraftMinute(time.minute);
      setDraftSecond(time.second);
      setDraftPeriod(to12Hour(time.hour).period);
    },
    [clockFormat, open, setCommittedValue]
  );

  /** `Alt+ArrowDown` from a segment: open the columns *and* go there. */
  const openWithColumnFocus = useCallback(() => {
    setAutoFocusHour(true);
    handleOpenChange(true);
  }, [handleOpenChange]);

  /** `Enter` in a segment commits the draft, matching the popover's Apply. */
  const handleFieldSubmit = useCallback(() => {
    if (open) handleApply();
  }, [handleApply, open]);

  // Generate column values
  const hours = generateHours(clockFormat);
  const minutes = generateMinutes(minuteStep);
  const seconds = generateSeconds();

  return (
    <>
      {/* Trigger Input */}
      <div ref={ref} className={cn("relative flex min-w-45 items-center", className)}>
        <PickerField
          ref={refs.setReference as React.Ref<HTMLDivElement>}
          className="w-full"
          icon={<Clock className="h-4 w-4" />}
          toggleLabel="Open time picker"
          toggleProps={getReferenceProps()}
          isOpen={open}
          contentId={contentId}
          isDisabled={isDisabled}
          isInvalid={isInvalid || outOfBounds}
          size={size}
          onClear={hasValue && !isDisabled ? handleClear : undefined}
          clearLabel="Clear time"
        >
          <TimeSegments
            className="h-full flex-1"
            id={inputId}
            labelledBy={labelledBy}
            describedBy={describedBy}
            isRequired={isRequired}
            value={segmentValue}
            onChange={handleSegmentsChange}
            format={format}
            clockFormat={clockFormat}
            isDisabled={isDisabled}
            isInvalid={isInvalid || outOfBounds}
            onOpenRequest={openWithColumnFocus}
            onSubmit={handleFieldSubmit}
          />
        </PickerField>

        {/* Hidden input for form submission */}
        {name && committedValue && <input type="hidden" name={name} value={temporalTimeToISO(committedValue, format)} />}
      </div>

      {/* Popover Content */}
      {open && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            id={contentId}
            role="dialog"
            aria-label="Choose time"
            style={floatingStyles}
            // Portalled out of the trigger's brand scope, so carry it across.
            data-brand={closestBrand(context.elements.domReference)}
            className="time-picker-panel border-(color:--time-picker-panel-border) z-popover rounded-xl border bg-(--time-picker-panel-bg) p-4 text-(--time-picker-panel-fg) shadow-lg backdrop-blur-(--surface-blur)"
            {...getFloatingProps()}
          >
            <div className="flex">
              {/* Presets Sidebar */}
              {presets && presets.length > 0 && (
                <div className="border-(color:--time-picker-panel-border) mr-3 flex flex-col gap-1 border-r pr-3">
                  {presets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      className={cn(
                        `time-picker-preset rounded-md bg-(--time-picker-preset-bg) px-3 py-1.5 text-left text-(--time-picker-preset-fg) text-sm transition-colors`,
                        `focus-visible:focus-ring-inset hover:bg-(--time-picker-preset-bg-hovered)`
                      )}
                      data-active={isPresetActive(preset) || undefined}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Time Columns */}
              <div className="flex flex-col gap-3">
                {/* Column Headers */}
                <div className="flex items-center justify-center gap-2">
                  <div className="w-14 text-center font-medium text-(--time-picker-label-fg) text-xs">Hour</div>
                  <div className="w-14 text-center font-medium text-(--time-picker-label-fg) text-xs">Min</div>
                  {format === "HH:mm:ss" && <div className="w-14 text-center font-medium text-(--time-picker-label-fg) text-xs">Sec</div>}
                  {clockFormat === "12h" && <div className="w-12 text-center font-medium text-(--time-picker-label-fg) text-xs" />}
                </div>

                {/* Scrollable Columns */}
                <div className="flex items-start gap-2">
                  {/* Hours */}
                  <TimeColumn
                    values={hours}
                    selected={draftHour}
                    onSelect={setDraftHour}
                    formatValue={clockFormat === "12h" ? (v) => String(v) : (v) => String(v).padStart(2, "0")}
                    autoFocusSelected={autoFocusHour}
                  />

                  {/* Minutes */}
                  <TimeColumn values={minutes} selected={draftMinute} onSelect={setDraftMinute} />

                  {/* Seconds (optional) */}
                  {format === "HH:mm:ss" && <TimeColumn values={seconds} selected={draftSecond} onSelect={setDraftSecond} />}

                  {/* AM/PM (12-hour only) */}
                  {clockFormat === "12h" && <PeriodSelector value={draftPeriod} onChange={setDraftPeriod} />}
                </div>

                <Separator />

                {/* Footer with Now / Cancel / Apply */}
                <div className="flex items-center justify-between">
                  <Button type="button" variant="ghost" size="sm" onClick={handleNow}>
                    Now
                  </Button>
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" size="sm" onClick={handleCancel}>
                      Cancel
                    </Button>
                    <Button type="button" variant="solid" intent="brand" size="sm" onClick={handleApply}>
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </FloatingPortal>
      )}
    </>
  );
});
TimePicker.displayName = "TimePicker";
