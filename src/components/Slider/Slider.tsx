"use client";

import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type SliderProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "onChange" | "size" | "min" | "max" | "step"
> & {
  /** The current value. Set it to control the component; leave it out and use `defaultValue`. */
  value?: number | undefined;
  /** The starting value when uncontrolled. Defaults to `min`. */
  defaultValue?: number | undefined;
  /** Called with the new value as the user drags or presses a key. */
  onValueChange?: ((value: number) => void) | undefined;
  /** The lowest value. Defaults to 0. @default 0 */
  min?: number | undefined;
  /** The highest value. Defaults to 100. @default 100 */
  max?: number | undefined;
  /** The distance between allowed values. Defaults to 1. @default 1 */
  step?: number | undefined;
};

/**
 * Picks a number from a range by dragging: volume, a price ceiling, how many
 * days to keep logs. A native `<input type="range">`, so the arrow keys,
 * Page Up/Down, Home and End, form submission and screen readers all work as
 * the browser does them.
 *
 * It has no visible label or value of its own. Put it in a `FormField` for
 * the label, and show the number beside it if the user needs it exactly.
 *
 * The filled part of the track is the brand colour at the strength controls
 * use, so it stays visible against the page even under a pastel brand.
 *
 * @keyboard
 * - A native range input: the arrow keys, PageUp / PageDown, Home and End work as the browser does them.
 */
export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ value: controlled, defaultValue, onValueChange, min = 0, max = 100, step = 1, className, style, ...props }, ref) => {
    const [own, setOwn] = React.useState(defaultValue ?? min);
    const value = controlled ?? own;
    const fill = max > min ? ((Math.min(Math.max(value, min), max) - min) / (max - min)) * 100 : 0;

    return (
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          const next = event.currentTarget.valueAsNumber;
          if (controlled === undefined) setOwn(next);
          onValueChange?.(next);
        }}
        style={{ "--slider-fill": `${fill}%`, ...style } as React.CSSProperties}
        className={cn(
          // The input is the hit area; the track and thumb are its pseudo-elements,
          // drawn once per engine. The track is one gradient: the brand fill up to
          // the value, the plain track after it (mirrored right-to-left).
          "slider focus-visible:focus-ring focus-visible:ring-(color:--slider-ring) h-5 w-full cursor-pointer appearance-none rounded-full bg-transparent disabled:cursor-not-allowed disabled:opacity-disabled",
          "[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--slider-fill-bg)_var(--slider-fill),var(--slider-track-bg)_var(--slider-fill))] rtl:[&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_left,var(--slider-fill-bg)_var(--slider-fill),var(--slider-track-bg)_var(--slider-fill))]",
          "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--slider-fill-bg)_var(--slider-fill),var(--slider-track-bg)_var(--slider-fill))] rtl:[&::-moz-range-track]:bg-[linear-gradient(to_left,var(--slider-fill-bg)_var(--slider-fill),var(--slider-track-bg)_var(--slider-fill))]",
          "[&::-webkit-slider-thumb]:border-(color:--slider-thumb-border) [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-thick [&::-webkit-slider-thumb]:bg-(--slider-thumb-bg) [&::-webkit-slider-thumb]:shadow-xs",
          "[&::-moz-range-thumb]:border-(color:--slider-thumb-border) [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-thick [&::-moz-range-thumb]:bg-(--slider-thumb-bg) [&::-moz-range-thumb]:shadow-xs",
          className
        )}
        {...props}
      />
    );
  }
);
Slider.displayName = "Slider";
