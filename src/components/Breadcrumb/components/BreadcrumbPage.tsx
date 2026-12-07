import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type BreadcrumbPageProps = React.HTMLAttributes<HTMLSpanElement>;

/** The last item of a `Breadcrumb`: the page the user is on. Not a link, and marked `aria-current="page"`. */
export const BreadcrumbPage = React.forwardRef<HTMLSpanElement, BreadcrumbPageProps>(({ className, ...props }, ref) => (
  <span ref={ref} aria-current="page" className={cn("breadcrumb-page font-medium text-(--breadcrumb-page-fg)", className)} {...props} />
));
BreadcrumbPage.displayName = "BreadcrumbPage";
