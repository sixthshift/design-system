/// <reference types="@testing-library/jest-dom" />

import { Modal, ModalBody, ModalFooter, ModalHeader } from "@sixthshift/design-system/modal";
import { Select } from "@sixthshift/design-system/select";
import { act, renderHook, render as rtlRender, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { PropsWithChildren } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ModalComponentProps } from "./hooks/useModal";
import { useModal } from "./hooks/useModal";
import { useToast } from "./hooks/useToast";
import { OverlayProvider, useOverlayContext } from "./OverlayContext";
import { createToastStore, toast, toastStore } from "./toastStore";

// Helper: happy-dom (like jsdom) doesn't play real CSS animations, so
// usePresence's "entering"/"exiting" states never resolve on their own.
// Dispatch the animationend event it listens for, exactly as Modal.test.tsx does.
const triggerAnimationEnd = (element: Element) => {
  element.dispatchEvent(new Event("animationend", { bubbles: true }));
};

const wrapper = ({ children }: PropsWithChildren) => <OverlayProvider>{children}</OverlayProvider>;

type ConfirmModalData = { label: string };

/** A modal whose footer exposes the `onClose`/`closeAll` props directly, mirroring useModal's own docstring example. */
const ConfirmModal = ({ onClose, closeAll, data }: ModalComponentProps<ConfirmModalData | undefined>) => (
  <Modal>
    <ModalHeader>
      <h3>{data?.label ?? "Confirm"}</h3>
    </ModalHeader>
    <ModalBody>Are you sure?</ModalBody>
    <ModalFooter>
      <button type="button" onClick={onClose}>
        Dismiss
      </button>
      <button type="button" onClick={closeAll}>
        Dismiss all
      </button>
    </ModalFooter>
  </Modal>
);

/** A modal that relies on Modal's own `closable` header (X) button instead of a footer button. */
const ClosableModal = () => (
  <Modal closable>
    <ModalHeader>
      <h3>Confirm</h3>
    </ModalHeader>
    <ModalBody>Are you sure?</ModalBody>
  </Modal>
);

const OpenModalButton = ({ label, buttonLabel = "Open modal" }: { label: string; buttonLabel?: string }) => {
  const { openModal } = useModal();
  return (
    <button type="button" onClick={() => openModal(ConfirmModal, { data: { label } })}>
      {buttonLabel}
    </button>
  );
};

const OpenClosableModalButton = () => {
  const { openModal } = useModal();
  return (
    <button type="button" onClick={() => openModal(ClosableModal)}>
      Open modal
    </button>
  );
};

const OpenToastButton = ({ duration, buttonLabel = "Open toast" }: { duration: number; buttonLabel?: string }) => {
  const { openToast } = useToast();
  return (
    <button type="button" onClick={() => openToast({ title: "Saved", children: "Your changes were saved.", duration })}>
      {buttonLabel}
    </button>
  );
};

// The unit project runs files without isolation, and the default store is
// module-level: every test that touches it must leave it empty.
afterEach(() => {
  for (const record of toastStore.snapshot()) toastStore.remove(record.id);
});

describe("useOverlayContext", () => {
  it("throws when used without an OverlayProvider ancestor", () => {
    // React logs the thrown render error to console.error; keep the test output clean.
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useModal())).toThrow();
    consoleSpy.mockRestore();
  });

  it("returns the modal stack and the toast store when used within an OverlayProvider", () => {
    const { result } = renderHook(() => useOverlayContext(), { wrapper });
    expect(result.current.modalStack[0]).toEqual([]);
    expect(result.current.toastStore.snapshot()).toEqual([]);
  });
});

describe("useModal", () => {
  describe("openModal", () => {
    it("pushes a modal onto the stack and renders it", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenModalButton label="First" />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open modal" }));

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText("First")).toBeInTheDocument();
    });

    it("passes the initial data through to the modal component", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenModalButton label="Delete item?" />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open modal" }));

      expect(screen.getByText("Delete item?")).toBeInTheDocument();
    });
  });

  describe("stacking order", () => {
    it("renders multiple modals simultaneously, in the order they were opened", () => {
      const { result } = renderHook(() => useModal(), { wrapper });

      act(() => {
        result.current.openModal(ConfirmModal, { data: { label: "First" } });
      });
      act(() => {
        result.current.openModal(ConfirmModal, { data: { label: "Second" } });
      });

      // The second (topmost) modal's own focus trap marks the first modal's
      // DOM aria-hidden, so `hidden: true` is needed to see both here.
      const dialogs = screen.getAllByRole("dialog", { hidden: true });
      expect(dialogs).toHaveLength(2);
      expect(dialogs[0]).toHaveTextContent("First");
      expect(dialogs[1]).toHaveTextContent("Second");
    });
  });

  describe("closing", () => {
    it("removes a modal from the stack via its close (X) button, after the exit animation completes", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenClosableModalButton />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open modal" }));
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Close" }));
      triggerAnimationEnd(screen.getByRole("dialog"));

      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("removes a modal from the stack via the onClose prop passed to the modal component", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenModalButton label="First" />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open modal" }));
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Dismiss" }));

      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument(), { timeout: 2000 });
    });

    it("closeAll removes every modal in the stack", async () => {
      const { result } = renderHook(() => useModal(), { wrapper });

      act(() => {
        result.current.openModal(ConfirmModal, { data: { label: "First" } });
      });
      act(() => {
        result.current.openModal(ConfirmModal, { data: { label: "Second" } });
      });
      expect(screen.getAllByRole("dialog", { hidden: true })).toHaveLength(2);

      act(() => {
        result.current.closeAllModals();
      });

      await waitFor(() => expect(screen.queryAllByRole("dialog", { hidden: true })).toHaveLength(0), { timeout: 2000 });
    });
  });

  describe("escape key handling", () => {
    it("closes only the topmost modal when Escape is pressed", async () => {
      const user = userEvent.setup();
      const { result } = renderHook(() => useModal(), { wrapper });

      act(() => {
        result.current.openModal(ConfirmModal, { data: { label: "First" } });
      });
      act(() => {
        result.current.openModal(ConfirmModal, { data: { label: "Second" } });
      });
      expect(screen.getAllByRole("dialog", { hidden: true })).toHaveLength(2);

      await user.keyboard("{Escape}");

      await waitFor(() => expect(screen.getAllByRole("dialog", { hidden: true })).toHaveLength(1), { timeout: 2000 });
      expect(screen.getByRole("dialog", { hidden: true })).toHaveTextContent("First");
    });

    it("leaves a stacked modal with dismissable={false} open on Escape", async () => {
      const user = userEvent.setup();
      const { result } = renderHook(() => useModal(), { wrapper });

      act(() => {
        result.current.openModal(() => (
          <Modal dismissable={false}>
            <ModalBody>Locked</ModalBody>
          </Modal>
        ));
      });
      expect(screen.getAllByRole("dialog", { hidden: true })).toHaveLength(1);

      await user.keyboard("{Escape}");
      await new Promise((r) => setTimeout(r, 400));
      expect(screen.getAllByRole("dialog", { hidden: true })).toHaveLength(1);
    });
  });

  describe("update", () => {
    it("updates the live data of an already-open modal", () => {
      const { result } = renderHook(() => useModal(), { wrapper });

      let update!: (data: ConfirmModalData) => void;
      act(() => {
        ({ update } = result.current.openModal(ConfirmModal, { data: { label: "Initial" } }));
      });
      expect(screen.getByText("Initial")).toBeInTheDocument();

      act(() => {
        update({ label: "Updated" });
      });

      expect(screen.queryByText("Initial")).not.toBeInTheDocument();
      expect(screen.getByText("Updated")).toBeInTheDocument();
    });
  });
});

describe("useToast", () => {
  describe("openToast", () => {
    it("pushes a toast onto the stack and renders it", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenToastButton duration={0} />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open toast" }));

      expect(screen.getByText("Saved")).toBeInTheDocument();
      expect(screen.getByText("Your changes were saved.")).toBeInTheDocument();
    });

    it("renders the toast as non-standalone, positioned by the provider's own container", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenToastButton duration={0} />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open toast" }));

      // A neutral toast is a polite live region (see Message).
      const message = screen.getByRole("status");
      const toastRoot = message.parentElement as HTMLElement;
      // OverlayContext positions the stack container; the Toast itself must not
      // also position itself, or the two "fixed" layouts would fight.
      expect(toastRoot).not.toHaveClass("fixed");

      const positionedContainer = toastRoot.parentElement?.parentElement as HTMLElement;
      expect(positionedContainer).toHaveClass("z-toast");
    });
  });

  describe("closeToast", () => {
    it("removes the toast after the exit animation completes", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenToastButton duration={0} />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open toast" }));
      expect(screen.getByText("Saved")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Dismiss" }));
      triggerAnimationEnd(screen.getByRole("status"));

      await waitFor(() => expect(screen.queryByText("Saved")).not.toBeInTheDocument());
    });
  });

  describe("auto-dismiss", () => {
    it("does not auto-dismiss when duration is 0", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenToastButton duration={0} />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open toast" }));
      expect(screen.getByText("Saved")).toBeInTheDocument();

      // Long enough that a real auto-dismiss timer (if any had been scheduled) would have fired.
      await new Promise((r) => setTimeout(r, 200));
      expect(screen.getByText("Saved")).toBeInTheDocument();
    });

    it("auto-dismisses after the given duration", async () => {
      const user = userEvent.setup();
      rtlRender(<OpenToastButton duration={50} />, { wrapper });

      await user.click(screen.getByRole("button", { name: "Open toast" }));
      expect(screen.getByText("Saved")).toBeInTheDocument();

      await new Promise((r) => setTimeout(r, 60));
      triggerAnimationEnd(screen.getByRole("status"));

      await waitFor(() => expect(screen.queryByText("Saved")).not.toBeInTheDocument());
    });
  });
});

describe("useToast opens with the content given at open time", () => {
  const ToastWithAction = ({ onAction }: { onAction: () => void }) => {
    const { openToast } = useToast();
    return (
      <button type="button" onClick={() => openToast({ title: "Saved", action: "Undo", onAction, duration: 0 })}>
        Open toast
      </button>
    );
  };

  it("uses the handler passed at open time, even after a re-render swapped it", async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const second = vi.fn();

    const { rerender } = rtlRender(<ToastWithAction onAction={first} />, { wrapper });
    rerender(<ToastWithAction onAction={second} />);

    await user.click(screen.getByRole("button", { name: "Open toast" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));

    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it("keeps openToast referentially stable across re-renders", () => {
    const identities: Array<(options: { title: string }) => unknown> = [];
    const Probe = ({ title }: { title: string }) => {
      const { openToast } = useToast();
      identities.push(openToast);
      return <span>{title}</span>;
    };

    const { rerender } = rtlRender(<Probe title="a" />, { wrapper });
    rerender(<Probe title="b" />);

    expect(identities.length).toBeGreaterThanOrEqual(2);
    expect(identities[identities.length - 1]).toBe(identities[identities.length - 2]);
  });

  it("one call site can show several toasts at once", async () => {
    const user = userEvent.setup();
    rtlRender(<OpenToastButton duration={0} />, { wrapper });

    await user.click(screen.getByRole("button", { name: "Open toast" }));
    await user.click(screen.getByRole("button", { name: "Open toast" }));

    expect(screen.getAllByText("Saved")).toHaveLength(2);
  });

  it("a danger toast stays until dismissed; the others expire", async () => {
    const DangerButton = () => {
      const { openToast } = useToast();
      return (
        <button type="button" onClick={() => openToast({ intent: "danger", title: "Failed" })}>
          Fail
        </button>
      );
    };
    const user = userEvent.setup();
    const store = createToastStore();
    rtlRender(<DangerButton />, { wrapper: ({ children }) => <OverlayProvider toasts={store}>{children}</OverlayProvider> });

    await user.click(screen.getByRole("button", { name: "Fail" }));
    expect(store.snapshot()[0]?.duration).toBe(0);
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");
  });

  it("closeAllToasts begins every toast's exit", async () => {
    const CloseAllButton = () => {
      const { closeAllToasts } = useToast();
      return (
        <button type="button" onClick={closeAllToasts}>
          Close all
        </button>
      );
    };
    const user = userEvent.setup();
    rtlRender(
      <>
        <OpenToastButton duration={0} />
        <CloseAllButton />
      </>,
      { wrapper }
    );

    await user.click(screen.getByRole("button", { name: "Open toast" }));
    await user.click(screen.getByRole("button", { name: "Open toast" }));
    await user.click(screen.getByRole("button", { name: "Close all" }));

    for (const status of screen.getAllByRole("status")) triggerAnimationEnd(status);
    await waitFor(() => expect(screen.queryByText("Saved")).not.toBeInTheDocument());
  });
});

describe("toast() from outside React", () => {
  it("renders on the provider's stack when called from a plain function", async () => {
    rtlRender(<div />, { wrapper });

    act(() => {
      toast({ intent: "success", title: "Timer done", children: "Rest the dough.", duration: 0 });
    });

    expect(screen.getByRole("status")).toHaveTextContent("Timer done");
    expect(screen.getByText("Rest the dough.")).toBeInTheDocument();
  });

  it("the handle closes it early, through the exit animation", async () => {
    rtlRender(<div />, { wrapper });

    let handle!: ReturnType<typeof toast>;
    act(() => {
      handle = toast({ title: "Working", duration: 0 });
    });
    expect(screen.getByText("Working")).toBeInTheDocument();

    act(() => handle.close());
    triggerAnimationEnd(screen.getByRole("status"));
    await waitFor(() => expect(screen.queryByText("Working")).not.toBeInTheDocument());
  });

  it("past the cap, the oldest falls off at once", () => {
    rtlRender(<div />, { wrapper });

    act(() => {
      for (const n of [1, 2, 3, 4]) toast({ title: `Toast ${n}`, duration: 0 });
    });

    expect(screen.queryByText("Toast 1")).not.toBeInTheDocument();
    expect(screen.getAllByRole("status")).toHaveLength(3);
  });

  it("the stack container carries the count and merges a className from the provider", () => {
    rtlRender(<div />, { wrapper: ({ children }) => <OverlayProvider toastClassName="bottom-24 md:bottom-6">{children}</OverlayProvider> });

    act(() => {
      toast({ title: "Placed", duration: 0 });
    });

    const container = screen.getByRole("status").parentElement?.parentElement?.parentElement as HTMLElement;
    expect(container).toHaveAttribute("data-count", "1");
    expect(container).toHaveClass("z-toast", "bottom-24", "md:bottom-6");
    expect(container).not.toHaveClass("bottom-6");
  });

  it("useToast outside any provider opens on the same default stack", () => {
    const { result } = renderHook(() => useToast());
    act(() => {
      result.current.openToast({ title: "Orphan", duration: 0 });
    });
    expect(toastStore.snapshot().map((record) => record.options.title)).toEqual(["Orphan"]);
  });
});

describe("toast stacking", () => {
  it("shows a separate toast for every openToast call", async () => {
    const user = userEvent.setup();
    rtlRender(<OpenToastButton duration={0} />, { wrapper });

    await user.click(screen.getByRole("button", { name: "Open toast" }));
    await user.click(screen.getByRole("button", { name: "Open toast" }));

    // The id used to be stable per hook instance, so the second push deduped
    // inside useStack and silently showed one toast.
    expect(screen.getAllByText("Saved")).toHaveLength(2);
  });

  it("does not drop a toast opened while the previous one is mid-exit", async () => {
    const user = userEvent.setup();
    rtlRender(<OpenToastButton duration={0} />, { wrapper });

    await user.click(screen.getByRole("button", { name: "Open toast" }));
    // Start the exit animation but do not finish it — the first toast is
    // still mounted, carrying its (previously shared) id.
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    await user.click(screen.getByRole("button", { name: "Open toast" }));

    expect(screen.getAllByText("Saved").length).toBeGreaterThanOrEqual(1);

    // Let the exiting toast leave; the fresh one must survive it.
    for (const status of screen.getAllByRole("status")) triggerAnimationEnd(status);
    await waitFor(() => expect(screen.getAllByText("Saved")).toHaveLength(1));
  });
});

describe("escape with a transient overlay above the modal stack", () => {
  const FruitModal = (_props: ModalComponentProps) => (
    <Modal>
      <ModalHeader>
        <h3>Pick a fruit</h3>
      </ModalHeader>
      <ModalBody>
        <Select aria-label="Fruit" options={[{ value: "apple", label: "Apple" }]} />
      </ModalBody>
    </Modal>
  );

  it("closes only the open Select dropdown, then the modal on the next press", async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useModal(), { wrapper });

    act(() => {
      result.current.openModal(FruitModal);
    });
    expect(screen.getByRole("dialog", { hidden: true })).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: "Fruit" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    // First Escape: the dropdown consumes it, the modal stays.
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(screen.getByRole("dialog", { hidden: true })).toBeInTheDocument();

    // Second Escape: nothing transient left, the modal closes.
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument(), { timeout: 2000 });
  });
});
