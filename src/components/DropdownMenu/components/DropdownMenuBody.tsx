"use client";

import { FloatingFocusManager, FloatingList, FloatingPortal } from "@floating-ui/react";
import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { useDropdownMenuContext } from "./DropdownMenuContext";

export type DropdownMenuBodyProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Name of a brand the theme defines, rendered as `data-brand`. Omitted, the menu copies its trigger's brand scope, which the portal would otherwise leave behind. */
  brand?: string | undefined;
};

/** The floating list of items. Portalled to the document body; unmounted when closed. */
export const DropdownMenuBody = React.forwardRef<HTMLDivElement, DropdownMenuBodyProps>(({ className, brand, children, ...props }, forwardedRef) => {
  const { open, refs, floatingStyles, floating, elementsRef, labelsRef, inheritedBrand, getFloatingProps, menuId, triggerId } = useDropdownMenuContext();
  if (!open) return null;

  return (
    <FloatingPortal>
      {/* Not modal: a menu doesn't trap the page. Focus starts on the menu
          itself for a pointer open; the list navigation moves it to the first
          item when opened from the keyboard. */}
      <FloatingFocusManager context={floating} modal={false} initialFocus={-1}>
        <div
          ref={(node) => {
            refs.setFloating(node);
            if (typeof forwardedRef === "function") forwardedRef(node);
            else if (forwardedRef) forwardedRef.current = node;
          }}
          id={menuId}
          role="menu"
          aria-labelledby={props["aria-label"] === undefined ? triggerId : undefined}
          style={floatingStyles}
          data-brand={brand ?? inheritedBrand}
          className={cn(
            "dropdown-menu border-(color:--dropdown-menu-border) z-popover flex min-w-44 flex-col rounded-lg border bg-(--dropdown-menu-bg) p-1 shadow-lg outline-none backdrop-blur-(--surface-blur)",
            className
          )}
          {...getFloatingProps(props)}
        >
          <FloatingList elementsRef={elementsRef} labelsRef={labelsRef}>
            {children}
          </FloatingList>
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
});
DropdownMenuBody.displayName = "DropdownMenuBody";
