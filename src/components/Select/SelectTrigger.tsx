"use client";

import { cn } from "@sixthshift/design-system/utils";
import { ChevronDown, X } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { type FieldSize, fieldBox, isAriaInvalid } from "../../internal/field";
import type { WritableRefObject } from "../../internal/types";

interface SelectTriggerButtonProps {
  setReference: (node: HTMLElement | null) => void;
  /** Consumer ref from Select, attached to this trigger's root element. */
  rootRef?: Ref<HTMLDivElement>;
  listboxId: string;
  open: boolean;
  disabled: boolean;
  collapsed: boolean;
  displayLabel: string;
  /** `displayLabel` is the placeholder, not a value. */
  isPlaceholder: boolean;
  showClearButton: boolean;
  /** Default `md`. */
  size?: FieldSize | undefined;
  className: string | undefined;
  onToggle: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
  onClear: (e: React.MouseEvent) => void;
  props: HTMLAttributes<HTMLElement>;
}

export const SelectTriggerButton = ({
  setReference,
  rootRef,
  listboxId,
  open,
  disabled,
  collapsed,
  displayLabel,
  isPlaceholder,
  showClearButton,
  size = "md",
  className,
  onToggle,
  onKeyDown,
  onClear,
  props,
}: SelectTriggerButtonProps) => {
  // The clear button must be a sibling of the trigger, not a descendant: nesting
  // one interactive control inside another is invalid HTML and leaves assistive
  // tech unable to reach the inner control (axe: nested-interactive).
  const showClear = showClearButton && !collapsed;

  return (
    <div ref={rootRef} data-invalid={isAriaInvalid(props["aria-invalid"]) || undefined} className={cn("select-trigger relative w-full", className)}>
      <button
        ref={setReference}
        type="button"
        onClick={onToggle}
        onKeyDown={onKeyDown}
        disabled={disabled}
        className={cn(
          `border-(color:--select-trigger-border) focus-visible:focus-ring-flush focus-visible:ring-(color:--select-trigger-ring) flex w-full cursor-pointer items-center gap-2 rounded-md border bg-(--select-trigger-bg) px-3 py-1 text-(--select-trigger-fg) shadow-xs transition-colors hover:bg-(--select-trigger-bg-hovered) disabled:cursor-not-allowed disabled:opacity-disabled`,
          fieldBox[size],
          collapsed ? "justify-center" : "justify-between"
        )}
        title={collapsed ? displayLabel : undefined}
        // The APG select-only combobox: a button-behaving element announced as
        // a combobox, which also admits aria-required — a plain button doesn't.
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        // The listbox unmounts when closed, so only reference it while it exists.
        aria-controls={open ? listboxId : undefined}
        {...props}
      >
        {collapsed ? (
          <span className="font-bold text-xs">{displayLabel.charAt(0)}</span>
        ) : (
          <>
            {/* The clear button is a sibling laid over the trigger, between the label
                and the chevron: the label keeps clear of it rather than the
                padding, which would push the chevron under it. */}
            <span className={cn("truncate", isPlaceholder && "text-(--select-trigger-placeholder-fg)", showClear && "mr-6")}>{displayLabel}</span>
            <span className="flex shrink-0 items-center gap-1">
              <ChevronDown className={cn("h-4 w-4 text-(--select-trigger-icon-fg) transition-transform", open && "rotate-180")} />
            </span>
          </>
        )}
      </button>
      {showClear && (
        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="select-trigger-clear focus-visible:focus-ring-flush focus-visible:ring-(color:--select-trigger-ring) absolute top-1/2 right-8 -translate-y-1/2 rounded-sm p-0.5 text-(--select-trigger-clear-fg) hover:bg-(--select-trigger-clear-bg-hovered) hover:text-(--select-trigger-clear-fg-hovered)"
          aria-label="Clear selection"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

interface SelectTriggerSearchProps {
  setReference: (node: HTMLElement | null) => void;
  /** Consumer ref from Select, attached to this trigger's root element. */
  rootRef?: Ref<HTMLDivElement>;
  listboxId: string;
  /** Id of the highlighted option — the input keeps focus and delegates to it. */
  activeOptionId: string | undefined;
  inputRef: React.RefObject<HTMLInputElement | null>;
  searchValue: string;
  disabled: boolean;
  displayLabel: string;
  open: boolean;
  /** Default `md`. */
  size?: FieldSize | undefined;
  className: string | undefined;
  onSearchChange: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  props: React.InputHTMLAttributes<HTMLInputElement>;
}

export const SelectTriggerSearch = ({
  setReference,
  rootRef,
  listboxId,
  activeOptionId,
  inputRef,
  searchValue,
  disabled,
  displayLabel,
  open,
  size = "md",
  className,
  onSearchChange,
  onKeyDown,
  props,
}: SelectTriggerSearchProps) => (
  // floating-ui anchors to this element and the consumer may also want it, so
  // both refs run off one callback rather than one silently winning.
  <div
    ref={(node) => {
      setReference(node);
      if (typeof rootRef === "function") rootRef(node);
      else if (rootRef) (rootRef as WritableRefObject<HTMLDivElement | null>).current = node;
    }}
    data-invalid={isAriaInvalid(props["aria-invalid"]) || undefined}
    className={cn("select-trigger relative flex w-full items-center", className)}
  >
    <input
      ref={inputRef as React.RefObject<HTMLInputElement>}
      type="text"
      value={searchValue}
      onChange={(e) => onSearchChange(e.target.value)}
      onKeyDown={onKeyDown}
      placeholder={displayLabel}
      disabled={disabled}
      className={cn(
        `border-(color:--select-trigger-border) focus-visible:focus-ring-flush focus-visible:ring-(color:--select-trigger-ring) flex-1 rounded-md border bg-(--select-trigger-bg) px-3 py-1 text-(--select-trigger-fg) shadow-xs transition-colors placeholder:text-(--select-trigger-placeholder-fg) disabled:cursor-not-allowed disabled:opacity-disabled`,
        fieldBox[size]
      )}
      role="combobox"
      aria-expanded={open}
      aria-controls={listboxId}
      aria-activedescendant={activeOptionId}
      aria-autocomplete="list"
      {...props}
    />
    <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-(--select-trigger-icon-fg)" />
  </div>
);
