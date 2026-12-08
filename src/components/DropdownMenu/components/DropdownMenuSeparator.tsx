import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type DropdownMenuSeparatorProps = React.HTMLAttributes<HTMLHRElement>;

/** A rule between groups of items, such as before a destructive action. An `<hr>`, so it is a separator to assistive tech. */
export const DropdownMenuSeparator = React.forwardRef<HTMLHRElement, DropdownMenuSeparatorProps>(({ className, ...props }, ref) => (
  <hr ref={ref} className={cn("dropdown-menu-separator border-(color:--dropdown-menu-separator-border) -mx-1 my-1 border-0 border-t", className)} {...props} />
));
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";
