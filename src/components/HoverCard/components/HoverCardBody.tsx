"use client";

import { FloatingPortal } from "@floating-ui/react";
import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { useHoverCardContext } from "./HoverCardContext";

export type HoverCardBodyProps = React.HTMLAttributes<HTMLDivElement> & {
  /**
   * Name of a brand the theme defines, rendered as `data-brand`. Omitted, the
   * body copies the brand scope of its trigger, which the portal would
   * otherwise leave behind.
   */
  brand?: string | undefined;
};

export const HoverCardBody = React.forwardRef<HTMLDivElement, HoverCardBodyProps>(({ className, brand, children, ...props }, forwardedRef) => {
  const { open, refs, floatingStyles, inheritedBrand, getFloatingProps } = useHoverCardContext();

  if (!open) return null;

  return (
    <FloatingPortal>
      <div
        ref={(node) => {
          refs.setFloating(node);
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        style={floatingStyles}
        data-brand={brand ?? inheritedBrand}
        className={cn(
          "hover-card border-(color:--hover-card-border) z-popover w-80 rounded-lg border bg-(--hover-card-bg) p-4 text-(--hover-card-fg) shadow-lg backdrop-blur-(--surface-blur)",
          className
        )}
        {...getFloatingProps(props)}
      >
        {children}
      </div>
    </FloatingPortal>
  );
});
HoverCardBody.displayName = "HoverCardBody";
