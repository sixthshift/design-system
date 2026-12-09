"use client";

import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type AvatarSize = "sm" | "md" | "lg";

export type AvatarProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Who this is. Read by screen readers, and the source of the initials shown when there is no image. */
  name: string;
  /** The picture. Optional: without one, or if it fails to load, the initials show instead. */
  src?: string | undefined;
  /** `sm` 24px, `md` 32px (default), `lg` 40px. @default "md" */
  size?: AvatarSize | undefined;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "size-6 text-[0.625rem]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
};

/** `Mei Tanaka` → `MT`, `cher` → `C`: the first letter of the first and last words. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/**
 * A person's picture, or their initials when there is no picture or it fails
 * to load. Round, in three sizes that line up with the field and button
 * heights of the same name.
 *
 * It is announced as an image named `name`. When the name is already written
 * next to it (a member list), pass `aria-hidden` so it isn't read twice.
 */
export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(({ name, src, size = "md", className, ...props }, ref) => {
  // Remember which picture failed, not just that one did: a new `src` gets
  // its own chance to load with no effect to reset anything.
  const [failedSrc, setFailedSrc] = React.useState<string | undefined>();
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      ref={ref}
      role="img"
      aria-label={name}
      className={cn(
        "avatar inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-(--avatar-bg) font-medium text-(--avatar-fg)",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {showImage ? (
        <img src={src} alt="" className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <span aria-hidden="true">{initialsOf(name)}</span>
      )}
    </span>
  );
});
Avatar.displayName = "Avatar";
