"use client";

import {
  autoUpdate,
  flip,
  offset,
  type Placement,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useListNavigation,
  useRole,
  useTypeahead,
} from "@floating-ui/react";
import { useControllableState } from "@sixthshift/design-system/hooks";
import type * as React from "react";
import { useId, useRef, useState } from "react";
import { closestBrand } from "../../internal/brandScope";
import { useEscapeLayer } from "../../internal/escapeLayers";
import { DropdownMenuBody } from "./components/DropdownMenuBody";
import { DropdownMenuContext } from "./components/DropdownMenuContext";
import { DropdownMenuItem } from "./components/DropdownMenuItem";
import { DropdownMenuLabel } from "./components/DropdownMenuLabel";
import { DropdownMenuSeparator } from "./components/DropdownMenuSeparator";
import { DropdownMenuTrigger } from "./components/DropdownMenuTrigger";

export type DropdownMenuProps = {
  /** Controlled open state. */
  open?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Open when first shown, uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Where the menu sits relative to its trigger. Defaults to `bottom-end`, the usual place for a "⋯" menu at the end of a row. @default "bottom-end" */
  placement?: Placement;
  children: React.ReactNode;
};

const DropdownMenuRoot = ({ open: controlledOpen, onOpenChange, defaultOpen = false, placement = "bottom-end", children }: DropdownMenuProps) => {
  const [open, setOpen] = useControllableState({ value: controlledOpen, defaultValue: defaultOpen, onChange: onOpenChange });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const elementsRef = useRef<(HTMLElement | null)[]>([]);
  const labelsRef = useRef<(string | null)[]>([]);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    strategy: "fixed",
    middleware: [offset(4), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useClick(context),
    useRole(context, { role: "menu" }),
    useDismiss(context),
    useListNavigation(context, { listRef: elementsRef, activeIndex, onNavigate: setActiveIndex, loop: true }),
    useTypeahead(context, { listRef: labelsRef, activeIndex, onMatch: (index) => open && setActiveIndex(index) }),
  ]);

  useEscapeLayer(open);

  const id = useId();

  return (
    <DropdownMenuContext.Provider
      value={{
        open,
        setOpen,
        activeIndex,
        refs: { setReference: refs.setReference, setFloating: refs.setFloating },
        floatingStyles,
        floating: context,
        elementsRef,
        labelsRef,
        inheritedBrand: closestBrand(context.elements.domReference),
        getReferenceProps,
        getFloatingProps,
        getItemProps,
        menuId: `dropdown-menu-${id}`,
        triggerId: `dropdown-menu-trigger-${id}`,
      }}
    >
      {children}
    </DropdownMenuContext.Provider>
  );
};

/**
 * A list of actions that opens from a button: the "⋯" menu on a table row,
 * a member's actions, a "More" button in a toolbar.
 *
 * For actions, not values: to pick a value that the control then shows, use
 * `Select`. For a panel of content, use `Popover`.
 *
 * Keyboard and screen readers get a real menu (`role="menu"` and
 * `menuitem`): Enter, Space or the arrow keys on the trigger open it, the
 * arrow keys move through items (wrapping), typing a letter jumps to the
 * item that starts with it, Escape or a click outside closes it, and focus
 * returns to the trigger. Choosing an item runs its `onSelect` and closes
 * the menu.
 *
 * ```tsx
 * <DropdownMenu>
 *   <DropdownMenuTrigger asChild>
 *     <Button variant="ghost" iconOnly aria-label="More actions"><MoreHorizontal /></Button>
 *   </DropdownMenuTrigger>
 *   <DropdownMenuBody>
 *     <DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem intent="danger" onSelect={remove}>Delete</DropdownMenuItem>
 *   </DropdownMenuBody>
 * </DropdownMenu>
 * ```
 *
 * @keyboard
 * - Enter, Space or the arrow keys on the trigger: open.
 * - Arrow keys: move through the items, wrapping. Typing a letter: jump to the item that starts with it.
 * - Enter or Space: run the item and close.
 * - Escape: close without choosing, and return focus to the trigger.
 */
export const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Trigger: DropdownMenuTrigger,
  Body: DropdownMenuBody,
  Item: DropdownMenuItem,
  Separator: DropdownMenuSeparator,
  Label: DropdownMenuLabel,
});
