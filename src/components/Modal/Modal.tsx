"use client";

import { FloatingFocusManager, FloatingOverlay, FloatingPortal, useDismiss, useFloating, useInteractions, useRole } from "@floating-ui/react";
import { useMergedFloatingRef, usePresence } from "@sixthshift/design-system/hooks";
import { cn } from "@sixthshift/design-system/utils";
import { forwardRef, type HTMLAttributes, type ReactNode, useCallback, useContext, useEffect, useId, useMemo, useState } from "react";
import { useOpenerBrand } from "../../internal/brandScope";
import { hasOpenEscapeLayer, useEscapeDialog } from "../../internal/escapeLayers";
import { ModalBody, ModalContext, ModalFooter, ModalHeader } from "./components";

// =============================================================================
// Types
// =============================================================================

export type ModalProps = Pick<HTMLAttributes<HTMLDivElement>, "className" | "style" | "aria-label" | "aria-labelledby" | "aria-describedby"> & {
  /**
   * Called when the modal's open state should change. Today Modal is mount-driven
   * (parent conditionally renders), so this fires only with `false` on dismissal.
   * The signature matches Popover/Tooltip/HoverCard/Tabs for API consistency and
   * leaves room to evolve Modal into a state-driven primitive later.
   */
  onOpenChange?: (open: boolean) => void;
  /** Modal size @default "md" */
  size?: "sm" | "md" | "lg" | "full";
  /** Children - use Modal.Header, Modal.Body, Modal.Footer */
  children: ReactNode;
  /**
   * When true (default), the user can dismiss the modal: Escape closes it, and
   * so does clicking outside unless `dismissOnOutsidePress` is false. When
   * false, neither does — only the X button (`closable`) or the caller can.
   * Same meaning as on Sheet.
   * @default true
   */
  dismissable?: boolean;
  /**
   * When true (default), clicking the backdrop closes the modal. Turn it off
   * for a form with unsaved input, where a stray click must not lose work.
   * Has no effect when `dismissable` is false. Sheet takes the same prop,
   * defaulting to false.
   * @default true
   */
  dismissOnOutsidePress?: boolean;
  /** When true, shows a close (X) button in the modal header */
  closable?: boolean;
  /** Vertical alignment on desktop. "center" (default) or "top" (anchored near top, content grows down) @default "center" */
  align?: "center" | "top";
  /**
   * Name of a brand the theme defines, rendered as `data-brand` on the dialog.
   * Omitted, the modal takes the brand scope of the control that opened it
   * (whatever held focus), since the portal leaves the trigger's scope behind.
   */
  brand?: string | undefined;
};

// =============================================================================
// Size classes
// =============================================================================

const sizeClasses = {
  sm: "not-narrow:w-80",
  md: "not-narrow:w-[28rem]",
  lg: "not-narrow:w-[36rem]",
  full: "not-narrow:w-[95%] not-narrow:h-[95%]",
};

// =============================================================================
// Modal
// =============================================================================

const ModalRoot = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      onOpenChange,
      size = "md",
      className,
      style,
      children,
      dismissable = true,
      dismissOnOutsidePress = true,
      closable,
      align = "center",
      brand,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    ref
  ) => {
    // Prefer explicit prop over context (context is set by useModal's overlay system)
    const contextValue = useContext(ModalContext);
    // A context means useModal's stack owns this modal — and with it, Escape
    // ordering. Without one the modal is mounted directly and handles its own.
    const isStackManaged = contextValue != null;
    // Context provides a parameterless onClose for programmatic modals; adapt to the boolean shape.
    const handleDismiss = useCallback(() => {
      if (onOpenChange) onOpenChange(false);
      else contextValue?.onClose();
    }, [onOpenChange, contextValue]);

    const { ref: presenceRef, state, isMounted, show, hide } = usePresence();
    // Mount-driven, so the modal is open for as long as it exists.
    const openerBrand = useOpenerBrand(true);

    useEffect(() => {
      show();
    }, [show]);

    const handleClose = useCallback(() => {
      hide(handleDismiss);
    }, [handleDismiss, hide]);

    const { refs, context } = useFloating({
      open: true,
      onOpenChange: (nextOpen, _event, reason) => {
        if (nextOpen) return;
        // A transient overlay (Select dropdown, Popover, picker) open above
        // this modal consumes the Escape itself — don't also close the modal.
        if (reason === "escape-key" && hasOpenEscapeLayer()) return;
        handleClose();
      },
    });

    const mergedRef = useMergedFloatingRef<HTMLDivElement>(refs, presenceRef, ref);

    // A stack-managed modal's Escape is handled by OverlayContext, so tell the
    // stack whether this one may be dismissed by it.
    const setStackDismissable = contextValue?.setDismissable;
    useEffect(() => {
      setStackDismissable?.(dismissable);
    }, [setStackDismissable, dismissable]);

    const dismiss = useDismiss(context, {
      enabled: dismissable,
      // Stack-managed modals leave Escape to OverlayContext, which closes
      // topmost-first. A directly-mounted modal has no stack above it and
      // handles its own Escape here.
      escapeKey: !isStackManaged,
      outsidePress: dismissOnOutsidePress,
      outsidePressEvent: "mousedown",
    });

    const role = useRole(context, {
      role: "dialog",
    });

    const { getFloatingProps } = useInteractions([dismiss, role]);

    // The dialog names itself from its header. `Modal.Header` stamps `titleId`
    // on itself and reports back, so a headerless modal falls through to the
    // caller's `aria-label` instead of referencing an id that isn't there.
    const titleId = useId();
    const [hasTitle, setHasTitle] = useState(false);
    const registerTitle = useCallback((present: boolean) => setHasTitle(present), []);

    // `aria-labelledby` beats `aria-label` in the name computation, so a caller
    // who passes a label must not also be pointed at the header — they would
    // never see their own string win.
    const labelledBy = ariaLabelledBy ?? (ariaLabel || !hasTitle ? undefined : titleId);

    const modalContextValue = useMemo(() => ({ onClose: handleClose, closable, titleId, registerTitle }), [closable, handleClose, titleId, registerTitle]);

    // While mounted (exit animation included), a non-modal Sheet underneath
    // must leave Escape to this dialog.
    useEscapeDialog(isMounted);

    if (!isMounted) return null;

    const isEntering = state === "entering";
    const isExiting = state === "exiting";

    return (
      // Self-portalled: `position: fixed` resolves against the nearest
      // transformed/filtered ancestor, so a modal rendered in place inside a
      // `transform` container would be positioned (and clipped) by it. Nested
      // FloatingPortals attach to the parent portal's node, so a stack-managed
      // modal stays inside the `OverlayProvider`'s custom `modal` root.
      <FloatingPortal>
        <FloatingFocusManager context={context} modal>
          <FloatingOverlay
            lockScroll
            className={cn("modal-overlay fixed inset-0 z-modal bg-(--modal-overlay-bg)", isEntering && "animate-fade-in", isExiting && "animate-fade-out")}
          >
            <div
              ref={mergedRef}
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel}
              aria-labelledby={labelledBy}
              aria-describedby={ariaDescribedBy}
              tabIndex={-1}
              data-state={state}
              data-brand={brand ?? openerBrand}
              className={cn(
                "modal fixed flex flex-col overflow-hidden outline-hidden",
                "border-(color:--modal-border) rounded-xl border bg-(--modal-bg) text-(--modal-fg) backdrop-blur-(--surface-blur)",
                // Size
                sizeClasses[size],
                // Cap height so ModalBody scrolls instead of overflowing the viewport
                "max-h-[95%]",
                // Narrow layout (the app's `narrow` variant, 40rem by default):
                // a bottom sheet, full width, rising from the bottom edge, and
                // padded clear of the iPhone home indicator. env() is 0 unless
                // the page sets `viewport-fit=cover`.
                "narrow:inset-x-0 narrow:bottom-0 narrow:rounded-b-none narrow:pb-[env(safe-area-inset-bottom)]",
                isEntering && "narrow:animate-slide-up-in",
                isExiting && "narrow:animate-slide-up-out",
                // Wide layout: horizontal center + vertical alignment
                "not-narrow:left-1/2 not-narrow:-translate-x-1/2",
                align === "center" && "not-narrow:top-1/2 not-narrow:-translate-y-1/2",
                align === "top" && "not-narrow:top-[15vh]",
                isEntering && "not-narrow:animate-fade-in",
                isExiting && "not-narrow:animate-fade-out",
                className
              )}
              style={style}
              {...getFloatingProps({})}
            >
              <ModalContext.Provider value={modalContextValue}>{children}</ModalContext.Provider>
            </div>
          </FloatingOverlay>
        </FloatingFocusManager>
      </FloatingPortal>
    );
  }
);
ModalRoot.displayName = "Modal";

// =============================================================================
// Compound Component Export
// =============================================================================

/**
 * A centered, backdrop-dimmed dialog that fully interrupts the page — the
 * background stays visually present but the user can't reach it. Reach for
 * `Modal` when the interruption should own the user's attention completely
 * (a confirmation, a focused form); reach for `Sheet` when the page behind
 * should stay visible and interactive, or `Popover` when there's no need for
 * a backdrop at all.
 *
 * `size` (`"sm" | "md" | "lg" | "full"`, default `"md"`) sets the desktop
 * width — every size slides up full-width from the bottom on mobile.
 * `align` positions the desktop dialog `"center"` (default) or `"top"`.
 * `dismissable` (default `true`) lets the user close the modal with Escape
 * or a backdrop click; `false` turns both off. `dismissOnOutsidePress`
 * (default `true`) turns off the backdrop click alone — for a form with
 * unsaved input. Sheet takes the same two props with the outside press off by
 * default. `closable` shows an X button in `Modal.Header`.
 *
 * Modal is mount-driven — a parent (or `useModal`'s stack) decides whether it
 * renders at all, so there's no `open` prop. `onOpenChange` still exists,
 * firing only with `false` on dismissal, so every overlay in this library
 * shares one open/close shape. Escape closes the modal: a directly-mounted
 * Modal handles it itself (via `useDismiss`), while one opened through
 * `useModal()` defers to `OverlayProvider`, which closes a stack of modals
 * topmost-first. `dismissable={false}` turns it off either way.
 * Either way, an Escape pressed while a transient overlay (Select dropdown,
 * Popover, picker) is open above the modal closes only that overlay.
 *
 * Focus moves into the modal on mount and is trapped there
 * (`FloatingFocusManager modal`) until it unmounts, then returns to whatever
 * triggered it. The dialog carries `role="dialog"` and `aria-modal="true"`,
 * and names itself from `Modal.Header` via `aria-labelledby` unless the
 * caller passes their own `aria-label`. It stays mounted through its
 * fade-out exit animation (`usePresence`), so `onOpenChange(false)` fires
 * only after the animation completes.
 *
 * Compound: `Modal.Header` (title + optional close button), `Modal.Body`
 * (scrolls internally so the modal itself never grows past the viewport),
 * `Modal.Footer` (action buttons). None are required.
 *
 * @keyboard
 * - Tab stays inside the dialog while it's open.
 * - Escape: close, unless `dismissable` is false. Focus returns to what opened it.
 */
export const Modal = Object.assign(ModalRoot, {
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
});
