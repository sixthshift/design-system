"use client";

import { autoUpdate, flip, offset, type Placement, shift, useDismiss, useFloating, useFocus, useHover, useInteractions, useRole } from "@floating-ui/react";
import { useControllableState } from "@sixthshift/design-system/hooks";
import { closestBrand } from "../../internal/brandScope";
import { TooltipBody } from "./components/TooltipBody";
import { TooltipContext } from "./components/TooltipContext";
import { TooltipTrigger } from "./components/TooltipTrigger";

export type TooltipProps = {
  /** Controlled open state */
  open?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Placement of the tooltip relative to trigger @default "top" */
  placement?: Placement;
  /** Delay before showing tooltip (ms) @default 300 */
  delayShow?: number;
  /** Delay before hiding tooltip (ms) @default 0 */
  delayHide?: number;
  /** Offset from the trigger in pixels @default 8 */
  offsetPx?: number;
  /** Children - compound components */
  children: React.ReactNode;
};

const TooltipRoot = ({ open: controlledOpen, onOpenChange, placement = "top", delayShow = 300, delayHide = 0, offsetPx = 8, children }: TooltipProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: false,
    onChange: onOpenChange,
  });

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    middleware: [offset(offsetPx), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  const hover = useHover(context, {
    delay: { open: delayShow, close: delayHide },
    move: false,
  });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "tooltip" });

  const { getReferenceProps, getFloatingProps } = useInteractions([hover, focus, dismiss, role]);

  const contextValue = {
    open,
    refs: {
      setReference: refs.setReference,
      setFloating: refs.setFloating,
    },
    floatingStyles,
    // Read at render: `domReference` is state, so this updates once the trigger mounts.
    inheritedBrand: closestBrand(context.elements.domReference),
    getReferenceProps,
    getFloatingProps,
  };

  return <TooltipContext.Provider value={contextValue}>{children}</TooltipContext.Provider>;
};

/**
 * NOTE: Storybook shows the copy in Tooltip.stories.tsx
 * (`parameters.docs.description.component`), not this comment. react-docgen
 * cannot extract a description from an `Object.assign` / cast export, so a
 * second copy here would only drift. Edit the stories file.
 *
 * @keyboard
 * - Shows while its trigger has keyboard focus.
 * - Escape: hide.
 */
export const Tooltip = Object.assign(TooltipRoot, {
  Trigger: TooltipTrigger,
  Body: TooltipBody,
});
