"use client";

import { cn } from "@sixthshift/design-system/utils";
import type { TimePeriod } from "./timepicker.types";

export type PeriodSelectorProps = {
  value: TimePeriod;
  onChange: (period: TimePeriod) => void;
};

export const PeriodSelector = ({ value, onChange }: PeriodSelectorProps) => {
  return (
    <div className="time-picker-column border-(color:--time-picker-column-border) flex h-48 w-12 flex-col items-center justify-center gap-1 rounded-lg border bg-(--time-picker-column-bg)/50">
      {(["AM", "PM"] as const).map((period) => (
        <button
          key={period}
          type="button"
          onClick={() => onChange(period)}
          className={cn(
            `time-picker-option w-10 cursor-pointer rounded-md bg-(--time-picker-option-bg) py-1.5 text-center text-(--time-picker-option-fg) text-sm transition-colors`,
            `focus-visible:focus-ring-inset hover:bg-(--time-picker-option-bg-hovered)`
          )}
          data-selected={value === period || undefined}
        >
          {period}
        </button>
      ))}
    </div>
  );
};
