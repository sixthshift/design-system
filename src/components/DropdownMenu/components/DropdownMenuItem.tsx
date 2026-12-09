"use client";

import { useListItem } from "@floating-ui/react";
import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { useDropdownMenuContext } from "./DropdownMenuContext";

export type DropdownMenuItemIntent = "neutral" | "danger";

export type DropdownMenuItemProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onSelect"> & {
  /** What happens when it's chosen, by click, Enter or Space. The menu closes after. */
  onSelect?: () => void;
  /** `danger` for an action that destroys something. Defaults to `neutral`. @default "neutral" */
  intent?: DropdownMenuItemIntent;
  /** An icon before the label. Decorative. */
  icon?: React.ReactNode;
  /** A keyboard shortcut shown at the end, for reference only (it isn't bound). */
  shortcut?: string;
};

/** One action in a `DropdownMenu`. */
export const DropdownMenuItem = React.forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  ({ onSelect, intent = "neutral", icon, shortcut, disabled, className, children, ...props }, forwardedRef) => {
    const { activeIndex, getItemProps, setOpen } = useDropdownMenuContext();
    const label = typeof children === "string" ? children : null;
    const item = useListItem({ label: disabled ? null : label });
    const active = item.index === activeIndex;

    return (
      <button
        ref={(node) => {
          item.ref(node);
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        type="button"
        role="menuitem"
        tabIndex={active ? 0 : -1}
        disabled={disabled}
        data-intent={intent}
        data-active={active || undefined}
        className={cn(
          "dropdown-menu-item flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-start text-(--dropdown-menu-item-fg) text-sm outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-disabled data-[active=true]:bg-(--dropdown-menu-item-bg-hovered) [&_svg]:size-4 [&_svg]:shrink-0",
          className
        )}
        {...getItemProps({
          ...props,
          onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
            props.onClick?.(event);
            onSelect?.();
            setOpen(false);
          },
        })}
      >
        {icon && <span aria-hidden="true">{icon}</span>}
        <span className="flex-1">{children}</span>
        {shortcut && <kbd className="font-sans text-(--dropdown-menu-shortcut-fg) text-xs">{shortcut}</kbd>}
      </button>
    );
  }
);
DropdownMenuItem.displayName = "DropdownMenuItem";
