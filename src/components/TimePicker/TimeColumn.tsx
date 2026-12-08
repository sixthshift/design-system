"use client";

import { cn } from "@sixthshift/design-system/utils";
import { useEffect, useRef } from "react";

export type TimeColumnProps = {
  values: number[];
  selected: number;
  onSelect: (value: number) => void;
  formatValue?: (value: number) => string;
  disabled?: (value: number) => boolean;
  /**
   * Move DOM focus to the selected option on mount.
   *
   * Off by default: a column that grabs focus when it appears is wrong for a
   * pointer user who clicked a trigger. `TimePicker` turns it on only when the
   * popover was opened from the keyboard (`Alt+ArrowDown`), where the whole
   * point of opening it was to pick an hour.
   */
  autoFocusSelected?: boolean;
};

export const TimeColumn = ({
  values,
  selected,
  onSelect,
  formatValue = (v) => String(v).padStart(2, "0"),
  disabled,
  autoFocusSelected = false,
}: TimeColumnProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Scroll selected item into view on mount and when selection changes
  useEffect(() => {
    if (selectedRef.current && containerRef.current) {
      const container = containerRef.current;
      const item = selectedRef.current;
      const containerRect = container.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const scrollTop = item.offsetTop - container.offsetTop - containerRect.height / 2 + itemRect.height / 2;
      container.scrollTo({ top: scrollTop, behavior: "smooth" });
    }
  }, []);

  // Seed focus once, when the caller asked for it. Keyed on the flag alone:
  // `selected` changes as the user picks, and re-running then would drag focus
  // back to the option they started from.
  //
  // `preventScroll`, because this lands before floating-ui has placed the
  // portalled popover and a plain focus() would scroll the page to where it
  // sits at that moment. The effect above already centres the option in the
  // column.
  useEffect(() => {
    if (autoFocusSelected) selectedRef.current?.focus({ preventScroll: true });
  }, [autoFocusSelected]);

  return (
    <div
      ref={containerRef}
      role="listbox"
      className="time-picker-column border-(color:--time-picker-column-border) h-48 w-14 overflow-y-auto overscroll-contain rounded-lg border bg-(--time-picker-column-bg)/50"
    >
      {/* Top spacer for centering first items */}
      <div className="h-19" aria-hidden="true" />
      <div className="flex flex-col gap-0.5">
        {values.map((value) => {
          const isSelected = value === selected;
          const isDisabled = disabled?.(value) ?? false;

          return (
            <button
              key={value}
              ref={isSelected ? selectedRef : undefined}
              type="button"
              role="option"
              aria-selected={isSelected}
              data-selected={isSelected || undefined}
              onClick={() => !isDisabled && onSelect(value)}
              disabled={isDisabled}
              className={cn(
                `time-picker-option mx-1 cursor-pointer rounded-md bg-(--time-picker-option-bg) py-1.5 text-center text-(--time-picker-option-fg) text-sm transition-colors`,
                `focus-visible:focus-ring-inset hover:bg-(--time-picker-option-bg-hovered)`,
                isDisabled && "cursor-not-allowed opacity-disabled"
              )}
            >
              {formatValue(value)}
            </button>
          );
        })}
      </div>
      {/* Bottom spacer for centering last items */}
      <div className="h-19" aria-hidden="true" />
    </div>
  );
};
