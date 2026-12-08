import { Caption } from "@sixthshift/design-system/caption";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

/**
 * Pieces the settings patterns share. Small on purpose: each pattern should
 * read as a page an app could copy, so anything here is something you would
 * write once in your own app too.
 */

/** The page heading every pattern opens with. */
export function SettingsHeader({ title = "Settings", description }: { title?: string; description?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <Heading>{title}</Heading>
      {description && <Muted>{description}</Muted>}
    </div>
  );
}

/**
 * "Saved", shown for two seconds after an instant-save setting changes, and
 * announced politely. Cheaper for the eye than a toast per switch, and it
 * sits next to what changed. Call `flash()` after the save succeeds.
 */
export function useSavedStatus() {
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const flash = () => {
    setShown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), 2000);
  };
  const status = (
    <Caption role="status" className="min-w-10 text-end">
      {shown ? "Saved" : ""}
    </Caption>
  );
  return { flash, status };
}

/** The page frame: a constrained column on the page background. */
export function SettingsPage({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <main className="min-h-screen bg-bg-normal p-6 text-fg-normal sm:p-10">
      <div className={wide ? "mx-auto flex max-w-5xl flex-col gap-8" : "mx-auto flex max-w-2xl flex-col gap-8"}>{children}</div>
    </main>
  );
}
