import { ChevronRight } from "lucide-react";
import * as React from "react";

export type BreadcrumbProps = React.HTMLAttributes<HTMLElement> & {
  /** One `BreadcrumbLink` per level, ending with a `BreadcrumbPage` for where the user is. Direct children only: each is wrapped in its own list item. */
  children: React.ReactNode;
};

/**
 * Where the current page sits in the app's hierarchy, as a trail of links.
 *
 * A `<nav>` landmark named "Breadcrumb" holding an ordered list, with a chevron
 * between levels (hidden from screen readers; the list already says it is a
 * sequence). The last item, a `BreadcrumbPage`, is marked `aria-current="page"`.
 *
 * ```tsx
 * <Breadcrumb>
 *   <BreadcrumbLink href="/">Home</BreadcrumbLink>
 *   <BreadcrumbLink href="/projects">Projects</BreadcrumbLink>
 *   <BreadcrumbPage>Settings</BreadcrumbPage>
 * </Breadcrumb>
 * ```
 *
 * A trail that runs out of room wraps rather than truncating, so no level is
 * hidden. For a router link, `<BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink>`.
 */
export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(({ children, className, "aria-label": label = "Breadcrumb", ...props }, ref) => {
  const items = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <nav ref={ref} aria-label={label} className={className} {...props}>
      <ol className="breadcrumb flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
        {items.map((item, index) => (
          <li key={item.key ?? index} className="inline-flex min-w-0 items-center gap-1.5">
            {index > 0 && <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-(--breadcrumb-separator-fg) rtl:rotate-180" />}
            {item}
          </li>
        ))}
      </ol>
    </nav>
  );
});
Breadcrumb.displayName = "Breadcrumb";
