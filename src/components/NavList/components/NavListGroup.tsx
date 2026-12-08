import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type NavListGroupProps = React.HTMLAttributes<HTMLDivElement> & {
  /** The group's heading ("Account", "Workspace"). Leave it out for an ungrouped list. */
  title?: React.ReactNode;
};

/**
 * A titled run of `NavListItem`s. The title is read just before the list, so
 * it needs no id wiring, which keeps NavList free of client-only hooks.
 */
export const NavListGroup = React.forwardRef<HTMLDivElement, NavListGroupProps>(({ title, className, children, ...props }, ref) => {
  return (
    <div ref={ref} className={cn("flex flex-col gap-1", className)} {...props}>
      {title && <span className="nav-list-group-title px-3 font-medium text-(--nav-list-group-title-fg) text-xs uppercase tracking-wide">{title}</span>}
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  );
});
NavListGroup.displayName = "NavListGroup";
