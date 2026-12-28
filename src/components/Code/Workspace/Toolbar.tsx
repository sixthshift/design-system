"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { Button, type ButtonVariant } from "../../Button";

export type Action = {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
};

export type ToolbarProps = HTMLAttributes<HTMLDivElement> & {
  /** Secondary actions, shown as buttons. */
  actions?: Action[] | undefined;
  /** The main action, shown last and emphasised. */
  primaryAction?: Action | undefined;
  /** Content at the start of the toolbar. */
  leftContent?: ReactNode;
  /** Content at the end of the toolbar. */
  rightContent?: ReactNode;
};

/**
 * Toolbar component for code editor with actions and custom content areas
 */
export const Toolbar = ({ actions = [], primaryAction, leftContent, rightContent, className, ...props }: ToolbarProps) => {
  return (
    <div
      {...props}
      className={`code-workspace-toolbar border-(color:--code-workspace-toolbar-border) flex items-center justify-between border-b bg-(--code-workspace-toolbar-bg) px-4 py-2 ${className ?? ""}`}
    >
      {/* Left content */}
      <div className="flex items-center gap-2">{leftContent}</div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {actions.map((action) => (
          <Button key={action.id} type="button" variant={action.variant || "ghost"} size="sm" onClick={action.onClick} disabled={action.disabled}>
            {action.icon && <span className="mr-1">{action.icon}</span>}
            {action.label}
          </Button>
        ))}
        {primaryAction && (
          <Button type="button" variant={primaryAction.variant || "solid"} size="sm" onClick={primaryAction.onClick} disabled={primaryAction.disabled}>
            {primaryAction.icon && <span className="mr-1">{primaryAction.icon}</span>}
            {primaryAction.label}
          </Button>
        )}
        {rightContent}
      </div>
    </div>
  );
};
