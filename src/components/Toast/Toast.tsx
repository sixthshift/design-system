"use client";

import { FloatingPortal, type FloatingPortalProps } from "@floating-ui/react";
import { Button } from "@sixthshift/design-system/button";
import { usePresence } from "@sixthshift/design-system/hooks";
import { Message, MessageActions, MessageBody, MessageDescription, MessageIcon, type MessageProps, MessageTitle } from "@sixthshift/design-system/message";
import { cn } from "@sixthshift/design-system/utils";
import { X } from "lucide-react";
import * as React from "react";

// =============================================================================
// Types
// =============================================================================

export type ToastProps = Omit<MessageProps, "size" | "actions"> & {
  /** Called when toast closes (after exit animation) */
  onClose?: () => void;
  /** Optional action button label */
  action?: string;
  /** Called when action button is clicked */
  onAction?: () => void;
  /** Portal root element (default: document.body) */
  root?: FloatingPortalProps["root"];
  /**
   * Set to `false` to play the exit animation and then call `onClose`. This is
   * how a stack dismisses a toast on a timer: the toast stays mounted through
   * its fade-out, and the stack drops it when `onClose` fires.
   * @default true
   */
  open?: boolean;
  /**
   * Whether Toast should render in a portal and position itself.
   * Set to false when Toast is rendered by a parent that handles positioning (e.g., OverlayContext).
   * @default true
   */
  standalone?: boolean;
};

// =============================================================================
// Toast
// =============================================================================

/**
 * A transient notification for the outcome of an action that already
 * happened — a save, a delete, a failed request — self-positioned bottom
 * center. Reach for `Toast` over `Message` when the feedback is about an
 * action and shouldn't stick around in the page's layout; reach for
 * `Message` when the feedback belongs inline, in the place the caller puts
 * it (a form's own validation state, an in-card page-load error).
 *
 * Toast renders `Message` internally (`<Message intent={intent}>` wrapping
 * `MessageIcon`/`MessageBody`/`MessageTitle`/`MessageDescription`), so it
 * inherits Message's live-region role mapping: `intent="danger"` gets
 * `role="alert"` (assertive), everything else gets `role="status"` (polite).
 * `action`/`onAction` render a link-style button in `MessageActions`; the
 * dismiss (X) button only renders when `onClose` is provided.
 *
 * `standalone` (default `true`) controls positioning: when `true`, Toast
 * portals itself (`FloatingPortal`, optionally to a custom `root`) and
 * applies the fixed bottom-center classes itself. Set it to `false` when a
 * parent already handles portalling and position — this is how
 * `ToastStack` renders it. Toast has no built-in auto-dismiss timer; that's
 * `ToastStack`'s job, one layer up, driven through `open`.
 *
 * Exit animation (`usePresence`) keeps Toast mounted through its fade-out,
 * so `onClose` fires only after the animation completes. Toast has no focus
 * trap and no Escape handling of its own — it's a passive notification, not
 * a dialog.
 */
export const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ className, intent = "neutral", brand, title, icon, action, onAction, onClose, root, open = true, standalone = true, children, ...props }, ref) => {
    const { ref: presenceRef, state, isMounted, show, hide } = usePresence();

    // `open` drives presence: enter on mount, exit when it flips false. The
    // close handler is read through a ref so a new identity does not replay
    // the exit.
    const onCloseRef = React.useRef(onClose);
    React.useEffect(() => {
      onCloseRef.current = onClose;
    });
    React.useEffect(() => {
      if (open) show();
      else hide(() => onCloseRef.current?.());
    }, [open, show, hide]);

    // Handle close with exit animation
    const handleClose = React.useCallback(() => {
      hide(() => {
        onClose?.();
      });
    }, [hide, onClose]);

    // Merge refs
    const mergedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        presenceRef(node);
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [presenceRef, ref]
    );

    if (!isMounted) return null;

    const isEntering = state === "entering";
    const isExiting = state === "exiting";

    const content = (
      <div
        ref={mergedRef}
        className={cn(
          // rounded-lg matches the Message inside: the shadow is cast by this
          // wrapper, so without it a theme with large corners or an offset
          // shadow shows a square box behind the rounded toast.
          "max-w-sm rounded-lg shadow-lg",
          standalone && "fixed bottom-6 left-1/2 z-toast -translate-x-1/2",
          isEntering && "animate-fade-in",
          isExiting && "animate-fade-out",
          className
        )}
        // On the wrapper rather than the Message, so the dismiss and action
        // buttons are in the same scope. A toast has no trigger to inherit
        // from: it is opened from code, often long after the click.
        data-brand={brand}
        {...props}
      >
        <Message intent={intent}>
          {icon && <MessageIcon>{icon}</MessageIcon>}
          <MessageBody>
            {title && <MessageTitle>{title}</MessageTitle>}
            <MessageDescription>{children}</MessageDescription>
            {action && (
              <MessageActions>
                <Button type="button" inline size="sm" className="font-medium" onClick={onAction}>
                  {action}
                </Button>
              </MessageActions>
            )}
          </MessageBody>
          {onClose && (
            <Button type="button" variant="ghost" iconOnly className="h-6 w-6 shrink-0 opacity-70 hover:opacity-100" onClick={handleClose} aria-label="Dismiss">
              <X className="h-4 w-4" />
            </Button>
          )}
        </Message>
      </div>
    );

    if (standalone) {
      return <FloatingPortal {...(root ? { root } : {})}>{content}</FloatingPortal>;
    }

    return content;
  }
);
Toast.displayName = "Toast";
