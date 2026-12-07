"use client";

import { cn } from "@sixthshift/design-system/utils";
import { ChevronDown } from "lucide-react";
import * as React from "react";
import { AccordionContext } from "../Accordion";

export type AccordionItemProps = Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, "title" | "open" | "onToggle"> & {
  /** What the section is called: the always-visible line you click to open it. */
  title: React.ReactNode;
  /** Open when first shown. */
  defaultOpen?: boolean | undefined;
  /** Set to control whether it is open; pair with `onOpenChange`. */
  open?: boolean | undefined;
  /** Called with the new state when the user opens or closes it. */
  onOpenChange?: ((open: boolean) => void) | undefined;
};

/**
 * One section of an `Accordion`: a native `<details>` whose `<summary>` is the
 * title, with a chevron that turns when open.
 */
export const AccordionItem = React.forwardRef<HTMLDetailsElement, AccordionItemProps>(
  ({ title, defaultOpen, open, onOpenChange, className, children, ...props }, forwardedRef) => {
    const name = React.useContext(AccordionContext);
    const ref = React.useRef<HTMLDetailsElement>(null);
    React.useImperativeHandle(forwardedRef, () => ref.current as HTMLDetailsElement);

    // `<details>` keeps its own open state in the DOM. Controlled, the prop wins:
    // write it through, and undo a toggle the parent didn't accept.
    React.useLayoutEffect(() => {
      if (open !== undefined && ref.current && ref.current.open !== open) ref.current.open = open;
    }, [open]);

    return (
      <details
        ref={ref}
        name={name}
        // Initial state only: React never rewrites an unchanged prop, so the
        // browser owns it from here unless `open` controls it.
        open={open ?? defaultOpen}
        onToggle={(event) => {
          const next = event.currentTarget.open;
          if (open !== undefined && next !== open) {
            onOpenChange?.(next);
            event.currentTarget.open = open;
            return;
          }
          onOpenChange?.(next);
        }}
        className={cn("accordion-item group border-(color:--accordion-item-border) border-b", className)}
        {...props}
      >
        <summary className="focus-visible:focus-ring focus-visible:ring-(color:--accordion-item-ring) flex cursor-pointer list-none items-center justify-between gap-3 rounded-sm py-3 font-medium text-(--accordion-item-title-fg) text-sm transition-colors hover:text-(--accordion-item-title-fg-hovered) [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-(--accordion-item-icon-fg) transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-3 text-(--accordion-item-content-fg) text-sm">{children}</div>
      </details>
    );
  }
);
AccordionItem.displayName = "AccordionItem";
