import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { Slot } from "../../../internal/Slot";

export type NavListItemProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** The page the user is on: highlighted, and announced as the current page. @default false */
  current?: boolean | undefined;
  /** An icon before the label. Decorative: the label names the link. */
  icon?: React.ReactNode;
  /** Render the child (a router's `Link`) with the item's styling, instead of an `<a>`. @default false */
  asChild?: boolean | undefined;
};

/** One link in a `NavList`. */
export const NavListItem = React.forwardRef<HTMLAnchorElement, NavListItemProps>(
  ({ current = false, icon, asChild = false, className, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "a";
    return (
      <li>
        <Comp
          ref={ref}
          aria-current={current ? "page" : undefined}
          data-current={current || undefined}
          className={cn(
            "nav-list-item focus-visible:focus-ring focus-visible:ring-(color:--nav-list-item-ring) flex items-center gap-2.5 rounded-md bg-(--nav-list-item-bg) px-3 py-1.5 text-(--nav-list-item-fg) text-sm transition-colors hover:bg-(--nav-list-item-bg-hovered) data-[current=true]:font-medium [&_svg]:size-4 [&_svg]:shrink-0",
            className
          )}
          {...props}
        >
          {asChild ? (
            children
          ) : (
            <>
              {icon && <span aria-hidden="true">{icon}</span>}
              {children}
            </>
          )}
        </Comp>
      </li>
    );
  }
);
NavListItem.displayName = "NavListItem";
