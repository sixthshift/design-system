import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { Slot } from "../../../internal/Slot";

export type BreadcrumbLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Render the child (a router's `Link`) with the link's styling, instead of an `<a>`. @default false */
  asChild?: boolean | undefined;
};

/** One level of a `Breadcrumb` that the user can go back to. */
export const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(({ asChild = false, className, ...props }, ref) => {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      ref={ref}
      className={cn(
        "breadcrumb-link focus-visible:focus-ring focus-visible:ring-(color:--breadcrumb-link-ring) rounded-sm text-(--breadcrumb-link-fg) underline-offset-4 transition-colors hover:text-(--breadcrumb-link-fg-hovered) hover:underline",
        className
      )}
      {...props}
    />
  );
});
BreadcrumbLink.displayName = "BreadcrumbLink";
