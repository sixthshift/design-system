"use client";

import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type AccordionProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Only one item open at a time: opening one closes the others. @default false */
  exclusive?: boolean | undefined;
};

/** The shared `name` that makes the browser keep one item open, when `exclusive`. */
export const AccordionContext = React.createContext<string | undefined>(undefined);

/**
 * A stack of sections that open and close: FAQs, settings groups, long forms
 * broken into parts. Each `AccordionItem` is a native `<details>`, so it works
 * before JavaScript loads, opens for the browser's find-in-page, and needs no
 * ARIA of its own.
 *
 * `exclusive` gives every item the same `name`, the browser's own way of
 * keeping one open at a time.
 *
 * No border or surface of its own beyond the rules between items: put it in a
 * Card, or straight on the page.
 *
 * @keyboard
 * - Each item's title is a native `<summary>`: Enter or Space opens and closes it.
 */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(({ exclusive = false, className, children, ...props }, ref) => {
  const id = React.useId();
  return (
    <AccordionContext.Provider value={exclusive ? id : undefined}>
      <div ref={ref} className={cn("accordion flex flex-col", className)} {...props}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
});
Accordion.displayName = "Accordion";
