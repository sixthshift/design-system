"use client";

import { Button } from "@sixthshift/design-system/button";
import { cn } from "@sixthshift/design-system/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";

export type PaginationSize = "sm" | "md";

export type PaginationProps = Omit<React.HTMLAttributes<HTMLElement>, "onChange"> & {
  /** How many pages there are. */
  pageCount: number;
  /** The current page, from 1. Set it to control the component; leave it out and use `defaultPage` to let it keep its own. */
  page?: number | undefined;
  /** The page to start on when uncontrolled. Defaults to 1. @default 1 */
  defaultPage?: number | undefined;
  /** Called with the new page when the user picks one. */
  onPageChange?: ((page: number) => void) | undefined;
  /**
   * Render real links instead of buttons, for pages with their own URL. Return
   * the href for a page; the browser (or your router, through an `onClick`
   * you attach) does the navigation.
   */
  getHref?: ((page: number) => string) | undefined;
  /** How many page numbers to show either side of the current one. Defaults to 1. @default 1 */
  siblingCount?: number | undefined;
  /** Button size: `md` (default) or `sm`, matching the Button and field sizes. @default "md" */
  size?: PaginationSize | undefined;
  /** Label for the previous-page button. Defaults to "Previous page". @default "Previous page" */
  previousLabel?: string | undefined;
  /** Label for the next-page button. Defaults to "Next page". @default "Next page" */
  nextLabel?: string | undefined;
};

type Slot = number | "gap-start" | "gap-end";

/**
 * The page numbers to show: always the first and last, the current one with
 * `siblings` either side, and a gap where pages are skipped. The count stays
 * the same as the current page moves, so the control doesn't change width
 * under the pointer (a gap takes the place of the page it hides).
 */
export function pageSlots(page: number, pageCount: number, siblings: number): Slot[] {
  const visible = siblings * 2 + 5; // first, last, current, siblings, two gaps
  if (pageCount <= visible) return Array.from({ length: pageCount }, (_, i) => i + 1);

  const start = Math.max(2, Math.min(page - siblings, pageCount - siblings * 2 - 2));
  const end = Math.min(pageCount - 1, Math.max(page + siblings, siblings * 2 + 3));
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return [1, ...(start > 2 ? (["gap-start"] as const) : []), ...middle, ...(end < pageCount - 1 ? (["gap-end"] as const) : []), pageCount];
}

/**
 * Moves through a long list one page at a time: previous and next, the first
 * and last page, and the pages around the current one.
 *
 * A `<nav>` landmark named "Pagination". The current page is marked
 * `aria-current="page"`. Below the `narrow` breakpoint only previous, the
 * current page and next remain.
 *
 * The page is a position, not a value a form submits, so the props are
 * `page` / `defaultPage` / `onPageChange` (as ImageGallery's `index`), not
 * `value`. Pages count from 1, as people do.
 */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      pageCount,
      page: controlled,
      defaultPage = 1,
      onPageChange,
      getHref,
      siblingCount = 1,
      size = "md",
      previousLabel = "Previous page",
      nextLabel = "Next page",
      className,
      "aria-label": label = "Pagination",
      ...props
    },
    ref
  ) => {
    const [own, setOwn] = React.useState(defaultPage);
    const count = Math.max(1, Math.floor(pageCount));
    const page = Math.min(Math.max(1, controlled ?? own), count);

    const go = (next: number) => {
      if (next < 1 || next > count || next === page) return;
      if (controlled === undefined) setOwn(next);
      onPageChange?.(next);
    };

    /** A page control: a link when the pages have URLs, otherwise a button. */
    const control = (target: number, children: React.ReactNode, extra: Partial<React.ComponentProps<typeof Button>>) =>
      getHref && !extra.disabled ? (
        <Button asChild size={size} {...extra}>
          <a href={getHref(target)} onClick={() => go(target)}>
            {children}
          </a>
        </Button>
      ) : (
        <Button type="button" size={size} onClick={() => go(target)} {...extra}>
          {children}
        </Button>
      );

    return (
      <nav ref={ref} aria-label={label} className={cn("pagination", className)} {...props}>
        <ul className="flex items-center gap-1">
          <li>
            {control(page - 1, <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />, {
              variant: "ghost",
              iconOnly: true,
              disabled: page === 1,
              "aria-label": previousLabel,
            })}
          </li>
          {pageSlots(page, count, siblingCount).map((slot) =>
            typeof slot === "number" ? (
              <li key={slot} className={cn(slot !== page && "narrow:hidden")}>
                {control(slot, slot, {
                  variant: slot === page ? "outline" : "ghost",
                  "aria-current": slot === page ? "page" : undefined,
                  "aria-label": `Page ${slot}`,
                  className: cn("px-2 tabular-nums", size === "sm" ? "min-w-8" : "min-w-9"),
                })}
              </li>
            ) : (
              <li key={slot} aria-hidden="true" className="narrow:hidden px-1 text-(--pagination-gap-fg) text-sm">
                …
              </li>
            )
          )}
          <li>
            {control(page + 1, <ChevronRight aria-hidden="true" className="rtl:rotate-180" />, {
              variant: "ghost",
              iconOnly: true,
              disabled: page === count,
              "aria-label": nextLabel,
            })}
          </li>
        </ul>
      </nav>
    );
  }
);
Pagination.displayName = "Pagination";
