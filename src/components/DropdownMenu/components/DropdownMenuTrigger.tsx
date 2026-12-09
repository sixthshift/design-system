"use client";

import * as React from "react";
import { Slot } from "../../../internal/Slot";
import { useDropdownMenuContext } from "./DropdownMenuContext";

export type DropdownMenuTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Render the child (usually a `Button`) as the trigger, instead of wrapping it in a `<button>`. @default false */
  asChild?: boolean;
};

/** The button that opens the menu. */
export const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, DropdownMenuTriggerProps>(({ asChild = false, children, ...props }, forwardedRef) => {
  const { refs, getReferenceProps, menuId, triggerId, open } = useDropdownMenuContext();
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={(node: HTMLButtonElement | null) => {
        refs.setReference(node);
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      }}
      type={asChild ? undefined : "button"}
      id={triggerId}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      {...getReferenceProps(props)}
    >
      {children}
    </Comp>
  );
});
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";
