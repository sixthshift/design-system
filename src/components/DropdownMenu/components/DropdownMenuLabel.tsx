import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type DropdownMenuLabelProps = React.HTMLAttributes<HTMLDivElement>;

/** A small heading over a group of items. Not selectable. */
export const DropdownMenuLabel = React.forwardRef<HTMLDivElement, DropdownMenuLabelProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("dropdown-menu-label px-2.5 pt-1.5 pb-1 font-medium text-(--dropdown-menu-label-fg) text-xs", className)} {...props} />
));
DropdownMenuLabel.displayName = "DropdownMenuLabel";
