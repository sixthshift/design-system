import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement> & {
  /** A circle rather than a rounded block, as a stand-in for an Avatar. Size it with `className`. @default false */
  circle?: boolean | undefined;
};

/**
 * A grey placeholder block that pulses while content loads, shaped like the
 * thing it stands in for. Size it with `className` (`h-4 w-32`); it fills its
 * container's width by default.
 *
 * Hidden from screen readers: a skeleton says nothing on its own. Mark the
 * region that is loading with `aria-busy="true"` instead, and give it a label
 * if the wait is long. docs/guide/situations/states.md has the loading patterns this serves.
 * The pulse stops under `prefers-reduced-motion`, like every animation here.
 */
export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(({ circle = false, className, ...props }, ref) => (
  <div
    ref={ref}
    aria-hidden="true"
    className={cn("skeleton block h-4 w-full animate-pulse bg-(--skeleton-bg)", circle ? "rounded-full" : "rounded-md", className)}
    {...props}
  />
));
Skeleton.displayName = "Skeleton";
