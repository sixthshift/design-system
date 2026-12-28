/// <reference types="@testing-library/jest-dom" />
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConfirmModal, type ConfirmModalProps } from "./ConfirmModal";

/** A promise the test settles by hand, to look at the dialog while it's running. */
function deferred() {
  let resolve: (value?: unknown) => void = () => {};
  const promise = new Promise((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

function setup(props: Partial<ConfirmModalProps> = {}) {
  const onClose = vi.fn();
  const onConfirm = vi.fn(props.onConfirm ?? (() => {}));
  render(<ConfirmModal title="Delete acme-website?" confirmLabel="Delete project" onClose={onClose} {...props} onConfirm={onConfirm} />);
  return {
    onClose,
    onConfirm,
    confirm: () => screen.getByRole("button", { name: "Delete project" }),
    cancel: () => screen.getByRole("button", { name: "Cancel" }),
  };
}

describe("ConfirmModal", () => {
  it("is named by its question and described by what will be lost", () => {
    setup({ description: "This can't be undone." });
    const dialog = screen.getByRole("dialog", { name: "Delete acme-website?" });
    expect(dialog).toHaveAccessibleDescription("This can't be undone.");
  });

  it("points at no description when there is none", () => {
    setup();
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
  });

  it("puts focus on Cancel, not the destructive button", async () => {
    const { cancel } = setup();
    await waitFor(() => expect(cancel()).toHaveFocus());
  });

  it("closes without acting on Cancel", async () => {
    const { cancel, onClose, onConfirm } = setup();
    await userEvent.click(cancel());
    expect(onClose).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("closes once a synchronous action returns", async () => {
    const { confirm, onClose, onConfirm } = setup();
    await userEvent.click(confirm());
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("holds everything while the action runs, then closes", async () => {
    const { promise, resolve } = deferred();
    const { confirm, cancel, onClose, onConfirm } = setup({ onConfirm: () => promise });
    await userEvent.dblClick(confirm());

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(confirm()).toBeDisabled();
    expect(cancel()).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(document.querySelector(".modal-overlay") as Element);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-state", expect.not.stringMatching("exiting"));
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => resolve());
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("starts to close on Escape when nothing is running", async () => {
    setup();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toHaveAttribute("data-state", "exiting");
  });

  it("stays open to try again when the action resolves to false", async () => {
    const { confirm, cancel, onClose, onConfirm } = setup({ onConfirm: async () => false });
    await userEvent.click(confirm());
    expect(onClose).not.toHaveBeenCalled();
    expect(cancel()).toBeEnabled();
    await userEvent.click(confirm());
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it("stays open and lets the error through when the action rejects", async () => {
    // Vitest fails a run on any unhandled rejection; this one is the point.
    const listeners = process.listeners("unhandledRejection");
    process.removeAllListeners("unhandledRejection");
    const reported = vi.fn();
    process.on("unhandledRejection", reported);
    try {
      const error = new Error("offline");
      const { confirm, onClose } = setup({ onConfirm: () => Promise.reject(error) });
      await userEvent.click(confirm());
      await waitFor(() => expect(reported).toHaveBeenCalledWith(error, expect.anything()));
      expect(onClose).not.toHaveBeenCalled();
      expect(confirm()).toBeEnabled();
    } finally {
      process.removeAllListeners("unhandledRejection");
      for (const listener of listeners) process.on("unhandledRejection", listener);
    }
  });
});
