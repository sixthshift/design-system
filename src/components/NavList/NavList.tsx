import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type NavListProps = React.HTMLAttributes<HTMLElement> & {
  /** What the list navigates, read by screen readers ("Settings"). Required: a page often has more than one navigation landmark. */
  "aria-label": string;
};

/**
 * A vertical list of links for moving between the sections of one area: a
 * settings sidebar, a docs table of contents, an account menu. Group related
 * links with `NavListGroup`; mark the page the user is on with `current`.
 *
 * A `<nav>` landmark. Where it sits (a sidebar beside the page, or a list
 * the page replaces on a phone) is the layout's call, not the list's; the
 * Patterns → Settings pages show both.
 */
export const NavList = React.forwardRef<HTMLElement, NavListProps>(({ className, children, ...props }, ref) => (
  <nav ref={ref} className={cn("nav-list flex flex-col gap-4", className)} {...props}>
    {children}
  </nav>
));
NavList.displayName = "NavList";
