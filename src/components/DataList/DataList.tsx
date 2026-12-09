import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type DataListOrientation = "horizontal" | "vertical";
export type DataListSize = "sm" | "md";

export type DataListProps = React.HTMLAttributes<HTMLDListElement> & {
  /**
   * `horizontal` (default): labels in one column sized to the longest label,
   * values beside them. Collapses to `vertical` under the `narrow` variant.
   * `vertical`: each label above its value.
   * @default "horizontal"
   */
  orientation?: DataListOrientation | undefined;
  /** Type size and row spacing: `md` (default) for Read density, `sm` for Scan and Browse. @default "md" */
  size?: DataListSize | undefined;
  /** Draw a faint rule between rows. @default false */
  dividers?: boolean | undefined;
};

/**
 * Text size and row padding. Rows are the direct children, so the list pads
 * them (`*:`); the first and last lose their outer half, because the list is
 * interior layout and the container around it owns that space.
 */
const sizeClasses: Record<DataListSize, string> = {
  sm: "text-xs *:py-1",
  md: "text-sm *:py-2",
};

/**
 * Read-only label/value pairs: account details, a record's metadata, a
 * deployment's facts. Renders a `<dl>`; each `DataListItem` is a `<div>`
 * grouping one `<dt>` and one `<dd>`.
 *
 * Horizontal is one CSS grid of three columns: label, value, actions. Every
 * item is a subgrid row, so all labels share one column sized to the longest
 * (capped at 40% of the list, past which labels wrap) and every action lines
 * up at the right edge, while each item stays one element. Vertical, and
 * horizontal under the `narrow` variant, drops the label column: the label
 * spans the row and the value sits under it, actions still at the right.
 *
 * No border or surface of its own. Put it inside a Card, Sheet or Popover.
 * Not a form control: `FormField` is the label + input wrapper.
 */
export const DataList = React.forwardRef<HTMLDListElement, DataListProps>(
  ({ orientation = "horizontal", size = "md", dividers = false, className, ...props }, ref) => (
    <dl
      ref={ref}
      data-orientation={orientation}
      data-size={size}
      className={cn(
        "data-list group/data-list grid grid-cols-[minmax(0,1fr)_auto] *:first:pt-0 *:last:pb-0 data-[orientation=horizontal]:not-narrow:grid-cols-[fit-content(40%)_minmax(0,1fr)_auto]",
        sizeClasses[size],
        dividers && "*:border-(color:--data-list-divider-border) *:not-last:border-b",
        className
      )}
      {...props}
    />
  )
);
DataList.displayName = "DataList";
