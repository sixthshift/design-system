"use client";

import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

type Loose<T extends string> = T | (string & {});

export type ActionBarVariantName = "docked" | "floating";
export type ActionBarVariant = Loose<ActionBarVariantName>;

export type ActionBarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /**
   * `docked` is a strip along the bottom edge, for a bar that's always there.
   * `floating` is a card just above it, for one that comes and goes. @default "docked"
   */
  variant?: ActionBarVariant | undefined;
  /** What the actions are about: a total, "Step 2 of 4", or why the main one can't go ahead yet. */
  message?: React.ReactNode;
  /** The buttons, the main action last. */
  children?: React.ReactNode;
};

/** Everything about a treatment but its colour, which both share. An unknown one is drawn as `docked`. */
const variantStructure: Record<string, string> = {
  docked: "bottom-0 border-t pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
  floating: "bottom-[max(1rem,env(safe-area-inset-bottom))] rounded-lg border py-3 shadow-lg",
};

/** Room left between the bar and a field scrolled clear of it. */
const GAP = 8;

/** If `target` is under the bar, scroll it to just above. */
function scrollClear(bar: HTMLElement, target: Element | null) {
  if (!(target instanceof HTMLElement) || bar.contains(target) || !bar.parentElement?.contains(target)) return;
  // A button being clicked must not move before the click lands. Text fields always match, however they got focus.
  if (!target.matches(":focus-visible")) return;
  const barBox = bar.getBoundingClientRect();
  const targetBox = target.getBoundingClientRect();
  // A hidden bar has no height, so it covers nothing.
  if (barBox.height === 0 || targetBox.bottom <= barBox.top || targetBox.top >= barBox.bottom) return;
  const before = target.style.scrollMarginBottom;
  const offset = Number.parseFloat(getComputedStyle(bar).bottom) || 0;
  target.style.scrollMarginBottom = `${barBox.height + offset + GAP}px`;
  target.scrollIntoView({ block: "nearest" });
  target.style.scrollMarginBottom = before;
}

/**
 * A bar along the bottom of the page that keeps its actions in reach while the
 * page scrolls: a total and Checkout, Back and Next, Approve and Reject.
 *
 * For a page longer than the screen. On a short one, put the buttons at the
 * end of the content instead.
 *
 * Sticky, not fixed: it keeps its own place at the end of the page, so it
 * never hides the last of the content. Put it last inside whatever it belongs
 * to. A field that takes focus underneath it, or that it appears on top of, is
 * scrolled clear.
 *
 * `variant="docked"` (the default) is part of the page: a strip along the
 * bottom edge. `variant="floating"` is a card over it, for a bar that comes and
 * goes: unsaved changes, or actions on what's selected.
 *
 * It spans its container, so a floating one goes inside the page's column. To
 * take a docked one to the edges of a padded page, cancel the
 * padding: `className="-mx-6 px-6"`. To sit above a tab bar, raise it:
 * `className="bottom-16 pb-3"`. Otherwise it pads itself clear of the
 * iPhone home indicator.
 *
 * Give it an `aria-label` to make it a landmark screen readers can jump to.
 *
 * For a bar that comes and goes, such as one for unsaved changes, keep it
 * mounted with `role="status"`, hide it with `className="hidden"`, and give it
 * its message and buttons only while it shows. A screen reader announces what
 * arrives in a status that was already there, not a status that arrives full.
 */
export const ActionBar = React.forwardRef<HTMLDivElement, ActionBarProps>(({ variant = "docked", message, children, className, ...props }, ref) => {
  const barRef = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => barRef.current as HTMLDivElement);

  React.useEffect(() => {
    const bar = barRef.current;
    const container = bar?.parentElement;
    if (!bar || !container) return;
    const onFocusIn = (event: FocusEvent) => scrollClear(bar, event.target as Element | null);
    container.addEventListener("focusin", onFocusIn);
    // The bar can also arrive, or grow, over the field someone is typing in.
    // One that slides in is still off the screen when its size changes, so look again once it lands.
    const onSettled = () => scrollClear(bar, document.activeElement);
    const observer = new ResizeObserver(onSettled);
    observer.observe(bar);
    bar.addEventListener("animationend", onSettled);
    return () => {
      container.removeEventListener("focusin", onFocusIn);
      observer.disconnect();
      bar.removeEventListener("animationend", onSettled);
    };
  }, []);

  return (
    <div
      ref={barRef}
      role={props["aria-label"] ? "region" : undefined}
      data-variant={variant}
      className={cn(
        "action-bar border-(color:--action-bar-border) sticky z-content-sticky flex flex-wrap items-center gap-x-4 gap-y-3 bg-(--action-bar-bg) px-4 text-(--action-bar-fg) text-sm print:hidden",
        variantStructure[variant] ?? variantStructure.docked,
        className
      )}
      {...props}
    >
      {message != null && message !== false && <div className="min-w-0">{message}</div>}
      {children != null && children !== false && <div className="flex grow items-center justify-end gap-2">{children}</div>}
    </div>
  );
});
ActionBar.displayName = "ActionBar";
