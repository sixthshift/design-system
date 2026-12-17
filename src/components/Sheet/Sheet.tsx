"use client";

import { FloatingFocusManager, FloatingPortal, useDismiss, useFloating, useInteractions, useRole } from "@floating-ui/react";
import { useMergedFloatingRef, usePresence } from "@sixthshift/design-system/hooks";
import { cn } from "@sixthshift/design-system/utils";
import { forwardRef, type HTMLAttributes, type ReactNode, useCallback, useEffect, useId, useMemo, useState } from "react";
import { useOpenerBrand } from "../../internal/brandScope";
import { hasOpenEscapeDialog, hasOpenEscapeLayer } from "../../internal/escapeLayers";
import { SheetBody, SheetContext, SheetFooter, SheetHeader } from "./components";

// =============================================================================
// Types
// =============================================================================

export type SheetProps = Pick<HTMLAttributes<HTMLDivElement>, "className" | "style" | "aria-label" | "aria-labelledby" | "aria-describedby"> & {
  /** Whether the sheet is open. Sheet owns its own mount lifecycle so exit animations can play. */
  open: boolean;
  /** Called when the sheet requests a state change (Esc, outside press, X button). */
  onOpenChange: (open: boolean) => void;
  /**
   * Which edge the sheet comes in from. `bottom` is full width and as tall as
   * its content, up to 85% of the viewport: the phone pattern, matching a
   * Modal in the narrow layout. An app wanting phone panels to rise and wide
   * ones to slide in passes a different side per layout.
   * @default "right"
   */
  side?: "right" | "left" | "bottom";
  /** Width of a left or right sheet in the wide layout. Narrow is always full width, and so is a bottom sheet. @default "md" */
  size?: "sm" | "md" | "lg";
  /**
   * When true (default), the user can dismiss the sheet: Escape closes it, and
   * so does clicking outside if `dismissOnOutsidePress` is true. When false,
   * neither does — only the X button (`closable`) or the caller can. Same
   * meaning as on Modal.
   * @default true
   */
  dismissable?: boolean;
  /**
   * When true, clicking outside the sheet closes it. Defaults to false — Sheet
   * is a persistent workspace, not a transient popover (Modal, which takes the
   * same prop, defaults it to true). Has no effect when `dismissable` is false.
   * @default false
   */
  dismissOnOutsidePress?: boolean;
  /** When true, shows a close (X) button in the header */
  closable?: boolean;
  /**
   * Name of a brand the theme defines, rendered as `data-brand` on the sheet.
   * Omitted, the sheet takes the brand scope of the control that opened it
   * (whatever held focus), since the portal leaves the trigger's scope behind.
   */
  brand?: string | undefined;
  /** Children — use Sheet.Header, Sheet.Body, Sheet.Footer */
  children: ReactNode;
};

// =============================================================================
// Size classes
// =============================================================================

const sizeClasses = {
  sm: "not-narrow:w-[22rem]",
  md: "not-narrow:w-[30rem]",
  lg: "not-narrow:w-[40rem]",
};

// =============================================================================
// Sheet
// =============================================================================

const SheetRoot = forwardRef<HTMLDivElement, SheetProps>(
  (
    {
      open,
      onOpenChange,
      side = "right",
      size = "md",
      dismissable = true,
      dismissOnOutsidePress = false,
      closable,
      brand,
      className,
      style,
      children,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    ref
  ) => {
    const { ref: presenceRef, state, isMounted, show, hide } = usePresence();
    const openerBrand = useOpenerBrand(open);

    // Drive presence from the controlled `open` prop.
    // When `open` flips to false, we play the exit animation, then unmount.
    useEffect(() => {
      if (open) {
        show();
      } else if (isMounted) {
        hide();
      }
    }, [open, isMounted, show, hide]);

    const requestClose = useCallback(() => {
      onOpenChange(false);
    }, [onOpenChange]);

    const { refs, context } = useFloating({
      open,
      onOpenChange: (nextOpen, _event, reason) => {
        if (nextOpen) return;
        // The sheet is non-modal, so overlays above it keep their own Escape
        // handling: a transient layer (Select dropdown, Popover, picker)
        // consumes the press, and an open Modal owns it. Only a bare Escape
        // — nothing stacked above — closes the sheet.
        if (reason === "escape-key" && (hasOpenEscapeLayer() || hasOpenEscapeDialog())) return;
        requestClose();
      },
    });

    const mergedRef = useMergedFloatingRef<HTMLDivElement>(refs, presenceRef, ref);

    const dismiss = useDismiss(context, {
      enabled: dismissable,
      escapeKey: true,
      outsidePress: dismissOnOutsidePress,
      outsidePressEvent: "mousedown",
    });

    const role = useRole(context, { role: "dialog" });

    const { getFloatingProps } = useInteractions([dismiss, role]);

    // Named from its header, same contract as Modal — see SheetContext.
    const titleId = useId();
    const [hasTitle, setHasTitle] = useState(false);
    const registerTitle = useCallback((present: boolean) => setHasTitle(present), []);

    // `aria-labelledby` beats `aria-label` in the name computation, so a caller
    // who passes a label must not also be pointed at the header — they would
    // never see their own string win.
    const labelledBy = ariaLabelledBy ?? (ariaLabel || !hasTitle ? undefined : titleId);

    const sheetContextValue = useMemo(() => ({ onClose: requestClose, closable, titleId, registerTitle }), [requestClose, closable, titleId, registerTitle]);

    if (!isMounted) return null;

    const isEntering = state === "entering";
    const isExiting = state === "exiting";

    return (
      // Self-portalled for the same reason as Modal: `position: fixed` inside
      // a transformed/filtered ancestor would anchor (and clip) the sheet to
      // that ancestor instead of the viewport. `FloatingPortal` preserves tab
      // order around the trigger for non-modal focus management.
      <FloatingPortal>
        <FloatingFocusManager context={context} modal={false}>
          <div
            ref={mergedRef}
            // Explicit, though `getFloatingProps` also supplies it from `useRole`:
            // the ARIA attributes below are only valid on a dialog, and static
            // analysis cannot see a role that arrives through a spread. Matches Modal.
            role="dialog"
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            aria-describedby={ariaDescribedBy}
            tabIndex={-1}
            data-state={state}
            data-side={side}
            data-brand={brand ?? openerBrand}
            className={cn(
              "sheet fixed bottom-0 z-sheet flex flex-col overflow-hidden bg-(--sheet-bg) text-(--sheet-fg) outline-hidden backdrop-blur-(--surface-blur)",
              "border-(color:--sheet-border) shadow-lg",
              // Every sheet reaches the bottom edge, so every sheet clears the
              // iPhone home indicator. env() is 0 unless the page sets
              // `viewport-fit=cover`.
              "pb-[env(safe-area-inset-bottom)]",
              side === "right" && "top-0 right-0 border-l",
              side === "left" && "top-0 left-0 border-r",
              side === "bottom" && "inset-x-0 max-h-[85%] rounded-t-xl border-t",
              side !== "bottom" && sizeClasses[size],
              "narrow:inset-x-0",
              isEntering && side === "right" && "animate-slide-right-in",
              isExiting && side === "right" && "animate-slide-right-out",
              isEntering && side === "left" && "animate-slide-left-in",
              isExiting && side === "left" && "animate-slide-left-out",
              isEntering && side === "bottom" && "animate-slide-up-in",
              isExiting && side === "bottom" && "animate-slide-up-out",
              className
            )}
            style={style}
            {...getFloatingProps({})}
          >
            <SheetContext.Provider value={sheetContextValue}>{children}</SheetContext.Provider>
          </div>
        </FloatingFocusManager>
      </FloatingPortal>
    );
  }
);
SheetRoot.displayName = "Sheet";

// =============================================================================
// Compound Component Export
// =============================================================================

/**
 * NOTE: Storybook shows the copy in Sheet.stories.tsx
 * (`parameters.docs.description.component`), not this comment. react-docgen
 * cannot extract a description from this declaration shape, so keeping a
 * second copy here would only drift. Edit the stories file.
 *
 * @keyboard
 * - Escape: close, unless `dismissable` is false.
 * - Focus isn't trapped: Tab can leave for the page beside it.
 */
export const Sheet = Object.assign(SheetRoot, {
  Header: SheetHeader,
  Body: SheetBody,
  Footer: SheetFooter,
});
