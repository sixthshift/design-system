import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { DataListCopyButton } from "./DataListCopyButton";

export type DataListItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What the value is ("Email", "Region"). Rendered in the `<dt>`. */
  label: React.ReactNode;
  /** The value. `null`, `undefined`, `false` or `""` renders an em dash, read as "Not set". */
  children?: React.ReactNode;
  /** Monospace the value and let it break anywhere: for IDs, hashes and keys. @default false */
  mono?: boolean | undefined;
  /** Add a button that copies the value's text. Shown on row hover and keyboard focus. @default false */
  copyable?: boolean | undefined;
  /** A per-row action ("Change"), placed in the action column at the right. */
  action?: React.ReactNode;
};

const isEmpty = (value: React.ReactNode) => value === null || value === undefined || value === false || value === "";

/** The plain text of a node, for the copy button's accessible name. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/**
 * One row of a `DataList`: a `<div>` holding the `<dt>` label and the `<dd>`
 * value. The `<dd>` also holds the action column (the copy button, then
 * `action`), because a `<div>` inside a `<dl>` may only contain `dt` and `dd`.
 *
 * The label sits on the value's first baseline, so it stays level with a
 * Badge, a link or the first line of a wrapped value. Values wrap rather than
 * truncate: `break-words` normally, `break-all` when `mono`.
 */
export const DataListItem = React.forwardRef<HTMLDivElement, DataListItemProps>(
  ({ label, children, mono = false, copyable = false, action, className, ...props }, ref) => {
    const empty = isEmpty(children);
    const canCopy = copyable && !empty;
    const labelText = textOf(label).trim();

    return (
      <div ref={ref} className={cn("group/data-list-item col-span-full grid grid-cols-subgrid items-baseline gap-y-1", className)} {...props}>
        <dt className="col-span-full min-w-0 break-words text-(--data-list-label-fg) group-data-[orientation=horizontal]/data-list:not-narrow:col-span-1 group-data-[orientation=horizontal]/data-list:not-narrow:pr-4">
          {label}
        </dt>
        <dd className="col-span-2 grid min-w-0 grid-cols-subgrid items-baseline">
          <span data-data-list-value="" className={cn("min-w-0 text-(--data-list-value-fg)", mono ? "break-all font-mono" : "break-words")}>
            {empty ? (
              <>
                <span aria-hidden="true" className="text-(--data-list-empty-fg)">
                  —
                </span>
                <span className="sr-only">Not set</span>
              </>
            ) : (
              children
            )}
          </span>
          {(canCopy || action) && (
            // One line of the value's height, centring its contents on that
            // line: a copy button taller than the text overhangs into the row
            // padding instead of pushing the row open, and the actions stay
            // level with the first line of a value that wraps.
            <span className="flex h-[1lh] items-center justify-end gap-1 self-start pl-3">
              {canCopy && <DataListCopyButton label={labelText ? `Copy ${labelText}` : "Copy value"} />}
              {action}
            </span>
          )}
        </dd>
      </div>
    );
  }
);
DataListItem.displayName = "DataListItem";
