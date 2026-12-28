"use client";

import { Button } from "@sixthshift/design-system/button";
import { Check, Copy, X } from "lucide-react";
import * as React from "react";

/** How long "Copied" (or the failure) stays before the button returns to rest. */
const FEEDBACK_MS = 2000;

type Status = "idle" | "copied" | "failed";

const announcement: Record<Status, string> = {
  idle: "",
  copied: "Copied",
  failed: "Couldn't copy",
};

/**
 * Copies the text of its row's value. The value is read from the rendered
 * DOM at click time, so a Timestamp, a link or any other node copies what the
 * reader sees.
 *
 * Hidden at rest and shown on row hover, on focus anywhere in the row, and
 * always on a coarse pointer, which has no hover. It is `opacity-0`, never
 * `hidden`, so it stays in the tab order. A refused or missing clipboard is
 * reported, not thrown.
 */
export function DataListCopyButton({ label }: { label: string }) {
  const [status, setStatus] = React.useState<Status>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  // `data-data-list-value` marks the value inside the `<dd>` (DataListItem),
  // so the copy is the value alone, not this button's live announcement.
  const copy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    const text = event.currentTarget.closest("dd")?.querySelector("[data-data-list-value]")?.textContent ?? "";
    let next: Status;
    try {
      await navigator.clipboard.writeText(text);
      next = "copied";
    } catch {
      next = "failed";
    }
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), FEEDBACK_MS);
  };

  const Icon = status === "copied" ? Check : status === "failed" ? X : Copy;

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        intent="neutral"
        size="xs"
        iconOnly
        aria-label={label}
        data-status={status}
        onClick={copy}
        className="size-6 opacity-0 pointer-coarse:opacity-100 focus-visible:opacity-100 group-focus-within/data-list-item:opacity-100 group-hover/data-list-item:opacity-100 data-[status=copied]:opacity-100 data-[status=failed]:opacity-100 group-data-[size=sm]/data-list:size-5 [&_svg]:size-3.5"
      >
        <Icon aria-hidden="true" />
      </Button>
      <span aria-live="polite" className="sr-only">
        {announcement[status]}
      </span>
    </>
  );
}
