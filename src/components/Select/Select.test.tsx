/// <reference types="@testing-library/jest-dom" />
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Select } from "./Select";

const options = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
] as const;

describe("Select", () => {
  describe("rendering", () => {
    it("renders a button trigger", () => {
      render(<Select value="apple" options={options} onValueChange={() => {}} />);
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("displays selected option label", () => {
      render(<Select value="banana" options={options} onValueChange={() => {}} />);
      expect(screen.getByText("Banana")).toBeInTheDocument();
    });

    it("displays placeholder when no value matches", () => {
      render(<Select value={"" as "apple"} options={options} onValueChange={() => {}} placeholder="Choose fruit" />);
      expect(screen.getByText("Choose fruit")).toBeInTheDocument();
    });

    it("draws the placeholder in the placeholder colour, and a value in the value's", () => {
      const { rerender } = render(<Select value={"" as "apple"} options={options} onValueChange={() => {}} placeholder="Choose fruit" />);
      expect(screen.getByText("Choose fruit")).toHaveClass("text-(--select-trigger-placeholder-fg)");
      rerender(<Select value="apple" options={options} onValueChange={() => {}} placeholder="Choose fruit" />);
      expect(screen.getByText("Apple")).not.toHaveClass("text-(--select-trigger-placeholder-fg)");
    });

    it("has aria-haspopup='listbox'", () => {
      render(<Select value="apple" options={options} onValueChange={() => {}} />);
      expect(screen.getByRole("combobox")).toHaveAttribute("aria-haspopup", "listbox");
    });
  });

  describe("dropdown behavior", () => {
    it("opens dropdown when clicked", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("shows all options when open", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("option", { name: "Apple" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Banana" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Cherry" })).toBeInTheDocument();
    });

    it("closes dropdown after selection", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.click(screen.getByRole("option", { name: "Banana" }));

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("sets aria-expanded when open", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
    });
  });

  describe("selection", () => {
    it("calls onChange with selected value", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.click(screen.getByRole("option", { name: "Cherry" }));

      expect(handleChange).toHaveBeenCalledWith("cherry");
    });

    it("marks selected option with aria-selected", async () => {
      const user = userEvent.setup();
      render(<Select value="banana" options={options} onValueChange={() => {}} />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("option", { name: "Banana" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "false");
    });
  });

  describe("showTick", () => {
    const tick = (name: string) => screen.getByRole("option", { name }).querySelector("svg");

    it("ticks only the selected option", async () => {
      const user = userEvent.setup();
      render(<Select defaultValue="banana" options={options} showTick />);

      await user.click(screen.getByRole("combobox"));
      expect(tick("Banana")).toHaveAttribute("aria-hidden", "true");
      expect(tick("Apple")).toBeNull();

      await user.click(screen.getByRole("option", { name: "Cherry" }));
      await user.click(screen.getByRole("combobox"));
      expect(tick("Cherry")).not.toBeNull();
      expect(tick("Banana")).toBeNull();
    });

    it("shows no tick by default", async () => {
      const user = userEvent.setup();
      render(<Select defaultValue="banana" options={options} />);

      await user.click(screen.getByRole("combobox"));
      expect(tick("Banana")).toBeNull();
    });

    it("adds nothing in multiple mode, which has checkboxes", async () => {
      const user = userEvent.setup();
      render(<Select<string> mode="multiple" defaultValue={["banana"]} options={options} showTick />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("option", { name: "Banana" }).querySelectorAll("svg")).toHaveLength(1);
    });
  });

  describe("disabled state", () => {
    it("can be disabled", () => {
      render(<Select value="apple" options={options} onValueChange={() => {}} disabled />);
      expect(screen.getByRole("combobox")).toBeDisabled();
    });

    it("does not open when disabled", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} disabled />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  describe("collapsed mode", () => {
    it("shows abbreviated trigger when collapsed", () => {
      render(<Select value="banana" options={options} onValueChange={() => {}} collapsed />);
      // Should show first letter of "Banana"
      expect(screen.getByText("B")).toBeInTheDocument();
    });

    it("does not open when collapsed", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} collapsed />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("shows title tooltip when collapsed", () => {
      render(<Select value="banana" options={options} onValueChange={() => {}} collapsed />);
      expect(screen.getByRole("combobox")).toHaveAttribute("title", "Banana");
    });
  });

  describe("keyboard behavior", () => {
    it("closes on Escape key", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      await user.keyboard("{Escape}");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("opens on ArrowDown when closed", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      screen.getByRole("combobox").focus();
      await user.keyboard("{ArrowDown}");
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("opens on ArrowUp when closed", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      screen.getByRole("combobox").focus();
      await user.keyboard("{ArrowUp}");
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("opens on Enter when closed", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      screen.getByRole("combobox").focus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("opens on Space when closed", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      screen.getByRole("combobox").focus();
      await user.keyboard(" ");
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("navigates down with ArrowDown", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowDown}");
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("banana");
    });

    it("navigates up with ArrowUp", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="banana" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowUp}");
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("apple");
    });

    it("jumps to first option with Home", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="cherry" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{Home}");
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("apple");
    });

    it("jumps to last option with End", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{End}");
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("cherry");
    });

    it("selects highlighted option with Enter", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowDown}{Enter}");

      expect(handleChange).toHaveBeenCalledWith("banana");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("selects highlighted option with Space", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowDown} ");

      expect(handleChange).toHaveBeenCalledWith("banana");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("supports type-ahead search", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("c");
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("cherry");
    });

    it("does not navigate past first option", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowUp}");
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("apple");
    });

    it("does not navigate past last option", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="cherry" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowDown}");
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("cherry");
    });

    it("closes on Tab", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      await user.keyboard("{Tab}");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("returns focus to trigger on Escape", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      const trigger = screen.getByRole("combobox");
      await user.click(trigger);
      await user.keyboard("{Escape}");

      expect(trigger).toHaveFocus();
    });

    it("returns focus to trigger after selection", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      const trigger = screen.getByRole("combobox");
      await user.click(trigger);
      await user.keyboard("{ArrowDown}{Enter}");

      expect(trigger).toHaveFocus();
    });
  });

  describe("focus management", () => {
    it("highlights selected option when opening", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="banana" options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      // Pressing Enter should select the currently highlighted (selected) option
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("banana");
    });

    it("highlights first option when no value selected", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value={"" as "apple"} options={options} onValueChange={handleChange} />);

      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{Enter}");

      expect(handleChange).toHaveBeenCalledWith("apple");
    });

    // The dropdown is focused before floating-ui places it, while it still sits
    // at the top of the document; a plain focus() would scroll the page there.
    // happy-dom does not scroll, so the flag is what can be checked here —
    // src/testing/popupFocusScroll.visual.test.tsx checks the page stays put.
    it("focuses the listbox without scrolling the page", async () => {
      const user = userEvent.setup();
      const focus = vi.spyOn(HTMLElement.prototype, "focus");
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      await user.click(screen.getByRole("combobox"));
      const listbox = screen.getByRole("listbox");
      const calls = focus.mock.calls.filter((_, i) => focus.mock.contexts[i] === listbox);
      focus.mockRestore();

      expect(calls).toEqual([[{ preventScroll: true }]]);
    });

    it("focuses the search input without scrolling the page", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);
      const focus = vi.spyOn(HTMLElement.prototype, "focus");

      await user.click(screen.getByRole("combobox"));
      // The open searchable trigger is a fresh input, so look it up afterwards.
      const input = screen.getByRole("combobox");
      const calls = focus.mock.calls.filter((_, i) => focus.mock.contexts[i] === input);
      focus.mockRestore();

      expect(calls).toContainEqual([{ preventScroll: true }]);
    });

    it("scrolls back to the trigger when the list closes", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);
      const trigger = screen.getByRole("combobox");
      const focus = vi.spyOn(trigger, "focus");

      await user.click(trigger);
      await user.click(screen.getByRole("option", { name: "Banana" }));
      const calls = [...focus.mock.calls];
      focus.mockRestore();

      expect(calls).toContainEqual([]);
      expect(calls).not.toContainEqual([{ preventScroll: true }]);
    });
  });

  describe("styling", () => {
    it("applies default classes to trigger", () => {
      render(<Select value="apple" options={options} onValueChange={() => {}} />);
      const button = screen.getByRole("combobox");
      expect(button).toHaveClass("rounded-md");
      expect(button).toHaveClass("border");
    });

    it("puts className on the root, so a width class sizes the whole field", () => {
      const { container } = render(<Select value="apple" options={options} onValueChange={() => {}} className="w-40" />);
      expect(container.firstElementChild).toHaveClass("select-trigger", "w-40");
      expect(container.firstElementChild).not.toHaveClass("w-full");
      expect(screen.getByRole("combobox")).not.toHaveClass("w-40");
    });
  });

  describe("ref forwarding", () => {
    it("forwards ref", () => {
      const ref = vi.fn();
      render(<Select ref={ref} value="apple" options={options} onValueChange={() => {}} />);
      expect(ref).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    });

    it("keeps the ref on an element when the searchable trigger replaces the button", async () => {
      // The trigger swaps from a button variant to an input variant on open, so
      // the ref detaches and reattaches. It must land on the new root, not go
      // null and stay there.
      const user = userEvent.setup();
      const seen: (HTMLDivElement | null)[] = [];
      render(
        <Select
          ref={(node) => {
            seen.push(node);
          }}
          value="apple"
          options={options}
          onValueChange={() => {}}
          searchable
        />
      );

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("combobox")).toBeInTheDocument();
      expect(seen.at(-1)).toBeInstanceOf(HTMLDivElement);
    });

    it("does not steal the floating-ui reference from the searchable trigger", async () => {
      // Both refs share one callback on that element; the dropdown can only
      // position if floating-ui still sees the anchor.
      const user = userEvent.setup();
      const ref = vi.fn();
      render(<Select ref={ref} value="apple" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });
  });

  describe("searchable mode", () => {
    it("renders as a button-backed combobox when closed", () => {
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);
      expect(screen.getByRole("combobox").tagName).toBe("BUTTON");
    });

    it("transforms to input when opened", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      expect(screen.getByRole("combobox").tagName).toBe("INPUT");
    });

    it("filters options based on search input", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "ba");

      // Should show only Banana
      expect(screen.getByRole("option", { name: "Banana" })).toBeInTheDocument();
      expect(screen.queryByRole("option", { name: "Apple" })).not.toBeInTheDocument();
      expect(screen.queryByRole("option", { name: "Cherry" })).not.toBeInTheDocument();
    });

    it("shows no results message when no matches", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "xyz");

      expect(screen.getByText('No results for "xyz"')).toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    it("is case-insensitive when filtering", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "BANANA");

      expect(screen.getByRole("option", { name: "Banana" })).toBeInTheDocument();
    });

    it("clears search when option is selected", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value="apple" options={options} onValueChange={handleChange} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "ba");
      await user.click(screen.getByRole("option", { name: "Banana" }));

      // Reopen to check search is cleared
      await user.click(screen.getByRole("combobox"));
      const newInput = screen.getByRole("combobox");
      expect(newInput).toHaveValue("");
    });

    it("clears search when dropdown is closed", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "test");

      // First escape clears search, second closes
      await user.keyboard("{Escape}");
      await user.keyboard("{Escape}");

      // Wait for dropdown to close and transform back to button
      await waitFor(() => expect(screen.getByRole("combobox").tagName).toBe("BUTTON"));

      // Reopen to check search is cleared
      await user.click(screen.getByRole("combobox"));
      const newInput = screen.getByRole("combobox");
      expect(newInput).toHaveValue("");
    });

    it("clears search on first Escape, closes on second", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "test");
      expect(input).toHaveValue("test");

      // First escape clears search
      await user.keyboard("{Escape}");
      expect(screen.getByRole("combobox")).toHaveValue("");
      expect(screen.getByRole("listbox")).toBeInTheDocument(); // Still open

      // Second escape closes — the trigger reverts to its button form
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.getByRole("combobox").tagName).toBe("BUTTON"));
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("navigates filtered options with arrow keys", async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();
      render(<Select value={"" as any} options={options} onValueChange={handleChange} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "ban");
      // Should show only Banana

      // Enter selects the highlighted (only) option
      await user.keyboard("{Enter}");

      // Should select Banana
      expect(handleChange).toHaveBeenCalledWith("banana");
    });

    it("opens dropdown on typing when closed", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

      const button = screen.getByRole("combobox");
      button.focus();

      await user.keyboard("b");

      // Should open dropdown and transform to input
      expect(screen.getByRole("combobox")).toBeInTheDocument();
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("uses selected value as placeholder in search input", async () => {
      const user = userEvent.setup();
      render(<Select value="banana" options={options} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      expect(input).toHaveAttribute("placeholder", "Banana");
    });

    it("allows Space in search input", async () => {
      const user = userEvent.setup();
      const moreOptions = [
        { value: "apple-pie", label: "Apple Pie" },
        { value: "banana-split", label: "Banana Split" },
      ];
      render(<Select value="apple-pie" options={moreOptions} onValueChange={() => {}} searchable />);

      await user.click(screen.getByRole("combobox"));
      const input = screen.getByRole("combobox");

      await user.type(input, "Banana Split");

      expect(input).toHaveValue("Banana Split");
      expect(screen.getByRole("option", { name: "Banana Split" })).toBeInTheDocument();
    });
  });

  describe("unique ids across instances", () => {
    it("gives each instance its own listbox id", async () => {
      const user = userEvent.setup();
      render(
        <>
          <Select value="apple" options={options} onValueChange={() => {}} />
          <Select value="banana" options={options} onValueChange={() => {}} />
        </>
      );

      // Opening the second would be an outside-press that dismisses the first,
      // so open them in turn and compare the ids each one generates.
      const triggers = screen.getAllByRole("combobox");

      await user.click(triggers[0]!);
      const firstId = screen.getByRole("listbox").id;
      await user.keyboard("{Escape}");

      await user.click(triggers[1]!);
      const secondId = screen.getByRole("listbox").id;
      await user.keyboard("{Escape}");

      expect(firstId).toBeTruthy();
      expect(secondId).toBeTruthy();
      expect(firstId).not.toBe(secondId);
    });

    it("points each trigger's aria-controls at its own listbox", async () => {
      const user = userEvent.setup();
      render(<Select value="apple" options={options} onValueChange={() => {}} />);

      const trigger = screen.getByRole("combobox");
      // Closed: the listbox is not mounted, so nothing should be referenced.
      expect(trigger).not.toHaveAttribute("aria-controls");

      await user.click(trigger);
      const listbox = screen.getByRole("listbox");
      expect(trigger).toHaveAttribute("aria-controls", listbox.id);
      await user.keyboard("{Escape}");
    });

    it("produces no duplicate element ids with two Selects rendered", async () => {
      const user = userEvent.setup();
      const { baseElement } = render(
        <>
          <Select value="apple" options={options} onValueChange={() => {}} />
          <Select value="banana" options={options} onValueChange={() => {}} />
        </>
      );

      const triggers = screen.getAllByRole("combobox");
      await user.click(triggers[0]!);
      await user.click(triggers[1]!);

      const allIds = Array.from(baseElement.querySelectorAll("[id]")).map((el) => el.id);
      expect(new Set(allIds).size).toBe(allIds.length);
      await user.keyboard("{Escape}");
    });
  });
});

describe("Select ARIA wiring", () => {
  it("names the listbox, which has no label of its own", async () => {
    const user = userEvent.setup();
    render(<Select value="apple" options={options} onValueChange={() => {}} placeholder="Choose fruit" />);

    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("listbox", { name: "Choose fruit" })).toBeInTheDocument();
  });

  it("prefers a caller-supplied label for the listbox", async () => {
    const user = userEvent.setup();
    render(<Select value="apple" options={options} onValueChange={() => {}} aria-label="Fruit" />);

    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
  });

  it("points aria-activedescendant at the highlighted option", async () => {
    const user = userEvent.setup();
    render(<Select value="apple" options={options} onValueChange={() => {}} />);

    await user.click(screen.getByRole("combobox"));
    const listbox = screen.getByRole("listbox");
    // Options are never focused — the listbox holds focus and delegates.
    expect(listbox).toHaveFocus();
    expect(listbox).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Apple" }).id);

    await user.keyboard("{ArrowDown}");
    expect(listbox).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Banana" }).id);
  });

  it("tracks the highlighted option from the search input in searchable mode", async () => {
    const user = userEvent.setup();
    render(<Select value="apple" options={options} onValueChange={() => {}} searchable />);

    await user.click(screen.getByRole("combobox"));
    const input = screen.getByRole("combobox");
    expect(input).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Banana" }).id);
  });

  it("does not act on keystrokes aimed at other elements", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Select value="apple" options={options} onValueChange={() => {}} />
        <input aria-label="Elsewhere" />
      </>
    );

    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    // The handler used to live on `document`, so an open Select swallowed keys
    // from every other control on the page — including Escape from an overlay
    // stacked above it.
    screen.getByLabelText("Elsewhere").focus();
    await user.keyboard("{Escape}{ArrowDown}");

    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Apple" }).id);
  });
});

describe("form integration", () => {
  it("mirrors the single-mode selection into a hidden input when name is set", async () => {
    const user = userEvent.setup();
    const { container } = render(<Select aria-label="Fruit" name="fruit" options={options} />);

    expect(container.querySelector('input[type="hidden"]')).not.toBeInTheDocument();

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Apple" }));

    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement;
    expect(hidden).toHaveAttribute("name", "fruit");
    expect(hidden).toHaveValue("apple");
  });

  it("mirrors every multiple-mode selection into name[] hidden inputs", () => {
    const { container } = render(<Select<string> aria-label="Fruit" name="fruit" mode="multiple" defaultValue={["apple", "banana"]} options={options} />);

    const hidden = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="hidden"]'));
    expect(hidden.map((input) => input.name)).toEqual(["fruit[]", "fruit[]"]);
    expect(hidden.map((input) => input.value)).toEqual(["apple", "banana"]);
  });

  it("stamps form onto the hidden input so the Select can live outside its <form>", () => {
    const { container } = render(<Select aria-label="Fruit" name="fruit" form="checkout" defaultValue="apple" options={options} />);
    expect(container.querySelector('input[type="hidden"]')).toHaveAttribute("form", "checkout");
  });

  it("marks the trigger aria-required when required is set", () => {
    render(<Select aria-label="Fruit" required options={options} />);
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-required", "true");
  });
});
