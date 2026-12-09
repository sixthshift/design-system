"use client";

import { Button } from "@sixthshift/design-system/button";
import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type SaveBarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Whether there are unsaved changes. The bar shows only while this is true. */
  open: boolean;
  /** Save the changes. */
  onSave: () => void;
  /** Throw the changes away and go back to what was saved. */
  onDiscard: () => void;
  /** While saving: the Save button shows a spinner and both buttons wait. @default false */
  saving?: boolean | undefined;
  /** What the bar says. Defaults to "You have unsaved changes". @default "You have unsaved changes" */
  message?: React.ReactNode;
  /** Defaults to "Save". @default "Save" */
  saveLabel?: string | undefined;
  /** Defaults to "Discard". @default "Discard" */
  discardLabel?: string | undefined;
};

/**
 * The bar that appears when a form has unsaved changes, with Save and
 * Discard, and stays in view while the user scrolls.
 *
 * For a section with several fields that should be saved together. Settings
 * that take effect on their own (a switch, the theme) save instantly and
 * don't need it; docs/patterns and the Patterns → Settings pages say which to
 * use when.
 *
 * Sticky, not fixed: it sticks to the bottom of whatever scrolls around it,
 * so put it last inside the form it belongs to. The message is announced
 * politely when the bar appears.
 */
export const SaveBar = React.forwardRef<HTMLDivElement, SaveBarProps>(
  (
    { open, onSave, onDiscard, saving = false, message = "You have unsaved changes", saveLabel = "Save", discardLabel = "Discard", className, ...props },
    ref
  ) => (
    // The live region stays mounted so the message is announced when it fills.
    <div ref={ref} role="status" className={cn("sticky bottom-4 z-content-sticky", !open && "hidden", className)} {...props}>
      {open && (
        <div className="save-bar border-(color:--save-bar-border) flex animate-slide-up-in flex-wrap items-center justify-between gap-3 rounded-lg border bg-(--save-bar-bg) py-2 ps-4 pe-2 text-(--save-bar-fg) text-sm shadow-lg">
          <span>{message}</span>
          <span className="flex gap-2">
            <Button variant="ghost" intent="neutral" size="sm" onClick={onDiscard} disabled={saving}>
              {discardLabel}
            </Button>
            <Button intent="brand" size="sm" onClick={onSave} loading={saving}>
              {saveLabel}
            </Button>
          </span>
        </div>
      )}
    </div>
  )
);
SaveBar.displayName = "SaveBar";
