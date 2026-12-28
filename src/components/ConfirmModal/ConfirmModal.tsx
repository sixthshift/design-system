"use client";

import { Button } from "@sixthshift/design-system/button";
import { Modal, type ModalProps } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import * as React from "react";

export type ConfirmModalProps = Pick<ModalProps, "className" | "style" | "aria-label"> & {
  /** The question, naming the thing: "Delete acme-website?" */
  title: React.ReactNode;
  /** What will be lost, in plain words. Read out with the title when the dialog opens. */
  description?: React.ReactNode;
  /** Anything else the decision needs, such as a field for a reason. */
  children?: React.ReactNode;
  /** The action, as a verb and noun: "Delete project". Never "Confirm" or "OK". */
  confirmLabel: string;
  /** Say what backing out means when "Cancel" is ambiguous: "Keep order". @default "Cancel" */
  cancelLabel?: string | undefined;
  /**
   * Do it. Return a promise and the dialog waits for it, then closes. Return
   * or resolve to `false` when it failed, and the dialog stays open to try again.
   */
  onConfirm: () => unknown;
  /** Stop rendering the dialog: it was cancelled, dismissed, or the action finished. */
  onClose: () => void;
};

/**
 * Asks before doing something that can't be undone, such as deleting a
 * project. For anything that can be undone, do it and offer Undo instead.
 *
 * Like Modal, it shows while it's rendered: render it to open, and stop
 * rendering it in `onClose`.
 *
 * While `onConfirm`'s promise runs, the danger button shows a spinner, both
 * buttons wait, and Escape and outside clicks do nothing, so the action can't
 * run twice or be hidden halfway. It then closes, unless the result is `false`.
 *
 * Reporting a failure is the caller's job: show a toast or a message, and
 * return `false`. A rejected promise also leaves the dialog open, but the
 * error is not caught here, so it reaches the app's error reporting.
 *
 * Focus starts on Cancel, or on the first field in `children`, never on the
 * danger button, so a stray Enter is harmless.
 *
 * @keyboard
 * - Tab stays inside the dialog while it's open.
 * - Escape: cancel, unless the action is running. Focus returns to what opened it.
 */
export const ConfirmModal = React.forwardRef<HTMLDivElement, ConfirmModalProps>(
  ({ title, description, children, confirmLabel, cancelLabel = "Cancel", onConfirm, onClose, ...props }, ref) => {
    const [running, setRunning] = React.useState(false);
    const descriptionId = React.useId();
    const hasDescription = description != null;
    const hasChildren = children != null;

    const confirm = async () => {
      setRunning(true);
      try {
        if ((await onConfirm()) !== false) onClose();
      } finally {
        setRunning(false);
      }
    };

    return (
      <Modal
        ref={ref}
        size="sm"
        dismissable={!running}
        onOpenChange={(open) => !open && onClose()}
        aria-describedby={hasDescription ? descriptionId : undefined}
        {...props}
      >
        <Modal.Header>{title}</Modal.Header>
        {(hasDescription || hasChildren) && (
          <Modal.Body className="flex flex-col gap-4">
            {hasDescription && (
              <Muted as="div" id={descriptionId}>
                {description}
              </Muted>
            )}
            {children}
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="ghost" intent="neutral" onClick={onClose} disabled={running}>
            {cancelLabel}
          </Button>
          <Button intent="danger" onClick={confirm} loading={running}>
            {confirmLabel}
          </Button>
        </Modal.Footer>
      </Modal>
    );
  }
);
ConfirmModal.displayName = "ConfirmModal";
