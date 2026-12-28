/// <reference types="@testing-library/jest-dom" />
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DataListItem } from "./components/DataListItem";
import { DataList } from "./DataList";

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn(writeText) }, configurable: true });
  return navigator.clipboard.writeText as ReturnType<typeof vi.fn>;
}

describe("DataList", () => {
  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, "clipboard");
  });

  describe("semantics", () => {
    it("renders a description list of terms and definitions", () => {
      const { container } = render(
        <DataList>
          <DataListItem label="Region">ap-southeast-2</DataListItem>
          <DataListItem label="Build">9f3c2a1</DataListItem>
        </DataList>
      );
      expect(container.querySelector("dl")).toBeInTheDocument();
      expect(screen.getAllByRole("term").map((t) => t.textContent)).toEqual(["Region", "Build"]);
      expect(screen.getAllByRole("definition").map((d) => d.textContent)).toEqual(["ap-southeast-2", "9f3c2a1"]);
    });

    it("groups each term with its definition in a div, the only wrapper a dl allows", () => {
      const { container } = render(
        <DataList>
          <DataListItem label="Region">ap-southeast-2</DataListItem>
        </DataList>
      );
      const item = container.querySelector("dl")!.firstElementChild!;
      expect(item.tagName).toBe("DIV");
      expect([...item.children].map((c) => c.tagName)).toEqual(["DT", "DD"]);
    });

    it("accepts a node as the label", () => {
      render(
        <DataList>
          <DataListItem label={<strong>Region</strong>}>ap-southeast-2</DataListItem>
        </DataList>
      );
      expect(screen.getByRole("term")).toContainHTML("<strong>Region</strong>");
    });

    it("forwards refs to the dl and the item div", () => {
      const listRef = vi.fn();
      const itemRef = vi.fn();
      render(
        <DataList ref={listRef}>
          <DataListItem ref={itemRef} label="Region">
            ap-southeast-2
          </DataListItem>
        </DataList>
      );
      expect(listRef).toHaveBeenCalledWith(expect.any(HTMLDListElement));
      expect(itemRef).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    });

    it("merges className last on both parts", () => {
      const { container } = render(
        <DataList className="custom-list">
          <DataListItem label="Region" className="custom-item">
            ap-southeast-2
          </DataListItem>
        </DataList>
      );
      expect(container.querySelector("dl")).toHaveClass("custom-list");
      expect(container.querySelector("dl > div")).toHaveClass("custom-item");
    });
  });

  describe("empty value", () => {
    it.each([
      ["null", null],
      ["undefined", undefined],
      ["an empty string", ""],
    ])("renders an em dash read as 'Not set' for %s", (_, value) => {
      render(
        <DataList>
          <DataListItem label="Phone">{value}</DataListItem>
        </DataList>
      );
      const definition = screen.getByRole("definition");
      expect(definition).toHaveTextContent("—");
      expect(screen.getByText("—")).toHaveAttribute("aria-hidden", "true");
      expect(screen.getByText("Not set")).toHaveClass("sr-only");
    });

    it("keeps 0 as a value", () => {
      render(
        <DataList>
          <DataListItem label="Retries">{0}</DataListItem>
        </DataList>
      );
      expect(screen.getByRole("definition")).toHaveTextContent("0");
      expect(screen.queryByText("Not set")).not.toBeInTheDocument();
    });

    it("offers no copy button when there is nothing to copy", () => {
      render(
        <DataList>
          <DataListItem label="Phone" copyable>
            {null}
          </DataListItem>
        </DataList>
      );
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
  });

  describe("mono", () => {
    it("is off by default and wraps at word edges", () => {
      render(
        <DataList>
          <DataListItem label="Name">Mei Tanaka</DataListItem>
        </DataList>
      );
      expect(screen.getByText("Mei Tanaka")).not.toHaveClass("font-mono");
      expect(screen.getByText("Mei Tanaka")).toHaveClass("break-words");
    });

    it("monospaces the value and breaks it anywhere", () => {
      render(
        <DataList>
          <DataListItem label="Build" mono>
            9f3c2a1
          </DataListItem>
        </DataList>
      );
      expect(screen.getByText("9f3c2a1")).toHaveClass("font-mono", "break-all");
    });
  });

  describe("copyable", () => {
    const renderCopyable = () =>
      render(
        <DataList>
          <DataListItem label="Build" mono copyable>
            9f3c2a1
          </DataListItem>
        </DataList>
      );

    it("names the button after the label", () => {
      renderCopyable();
      const button = screen.getByRole("button", { name: "Copy Build" });
      expect(button).toBeInTheDocument();
      // Not a submit button, or copying would submit a form around the list.
      expect(button).toHaveAttribute("type", "button");
    });

    it("names the button from a node label's text", () => {
      render(
        <DataList>
          <DataListItem label={<span>API key</span>} copyable>
            sk_live
          </DataListItem>
        </DataList>
      );
      expect(screen.getByRole("button", { name: "Copy API key" })).toBeInTheDocument();
    });

    it("copies the value's text and announces it", async () => {
      const writeText = stubClipboard(() => Promise.resolve());
      renderCopyable();
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Copy Build" }));
      });
      expect(writeText).toHaveBeenCalledWith("9f3c2a1");
      expect(screen.getByText("Copied")).toBeInTheDocument();
      expect(screen.getByText("Copied").closest("[aria-live]")).toHaveAttribute("aria-live", "polite");
    });

    it("clears the feedback after a moment", async () => {
      vi.useFakeTimers();
      stubClipboard(() => Promise.resolve());
      renderCopyable();
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Copy Build" }));
      });
      expect(screen.getByText("Copied")).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(screen.queryByText("Copied")).not.toBeInTheDocument();
    });

    it("reports a refused clipboard without throwing", async () => {
      stubClipboard(() => Promise.reject(new Error("denied")));
      renderCopyable();
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Copy Build" }));
      });
      expect(screen.getByText("Couldn't copy")).toBeInTheDocument();
      expect(screen.queryByText("Copied")).not.toBeInTheDocument();
    });

    it("reports a missing clipboard API without throwing", async () => {
      Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
      renderCopyable();
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Copy Build" }));
      });
      expect(screen.getByText("Couldn't copy")).toBeInTheDocument();
    });
  });

  describe("action", () => {
    it("renders the action inside the definition, after the value", () => {
      render(
        <DataList>
          <DataListItem label="Email" action={<button type="button">Change</button>}>
            mei@example.com
          </DataListItem>
        </DataList>
      );
      const definition = screen.getByRole("definition");
      const action = screen.getByRole("button", { name: "Change" });
      expect(definition).toContainElement(action);
      expect(screen.getByText("mei@example.com").compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("renders no action column when there is no action", () => {
      render(
        <DataList>
          <DataListItem label="Email">mei@example.com</DataListItem>
        </DataList>
      );
      expect(screen.getByRole("definition").children).toHaveLength(1);
    });
  });
});
