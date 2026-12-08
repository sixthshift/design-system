import { Heading } from "@sixthshift/design-system/heading";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import { cn } from "@sixthshift/design-system/utils";
import type { Meta, StoryObj } from "@storybook/react";
import { CornerDownLeft, FileText, Search } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { PAGES, page, spaceOf } from "./fixtures";

const meta = {
  title: "Patterns/Knowledge base/Quick search",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const RECENT = ["architecture", "on-call", "roadmap"].map(page);

/**
 * **Use for** jumping to a page you already know exists, from anywhere,
 * without leaving what you're doing. It's how regular readers search: they
 * know the title, roughly, and want to be there in a keystroke.
 *
 * - **⌘K, or the Search button in the frame, opens it** near the top of the
 *   screen, over whatever page you're on.
 * - **Your recent pages before you type**, since the page you want is
 *   often one you just left.
 * - **Results as you type, the first one ready**: Enter opens it, the arrow
 *   keys move, Escape closes. The keys are listed at the bottom.
 * - **Each result says which space it's in**, to tell apart pages with
 *   similar titles.
 * - For everything a search found, with filters, use Search results.
 */
export const QuickSearch: StoryObj = {
  name: "Quick search",
  render: () => {
    const [open, setOpen] = useState(true);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const [opened, setOpened] = useState<string | null>(null);
    const listId = useId();
    const q = query.trim().toLowerCase();
    const results = q ? PAGES.filter((p) => p.title.toLowerCase().includes(q)).slice(0, 8) : RECENT;

    useEffect(() => {
      const onKey = (event: globalThis.KeyboardEvent) => {
        if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          setOpen(true);
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, []);

    const go = (id: string) => {
      setOpened(page(id).title);
      setOpen(false);
      setQuery("");
      setActive(0);
    };
    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive((i) => (results.length ? (i + step + results.length) % results.length : 0));
      } else if (event.key === "Enter" && results[active]) {
        event.preventDefault();
        go(results[active].id);
      }
    };

    return (
      <DocsFrame onSearch={() => setOpen(true)}>
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          <Heading as="h1" className="text-3xl">
            {opened ?? "Architecture overview"}
          </Heading>
          <Muted>The page you were reading stays underneath. Press ⌘K, or choose Search, to open quick search.</Muted>
        </div>

        {open && (
          <Modal onOpenChange={setOpen} align="top" size="md" aria-label="Search docs">
            <div className="flex flex-col">
              <div className="border-border-normal border-b p-3">
                <TextInput
                  autoFocus
                  iconLeft={<Search />}
                  role="combobox"
                  aria-label="Search pages"
                  aria-expanded
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
                  placeholder="Search pages…"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onKeyDown}
                />
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                <span id={`${listId}-label`} className="block px-2 py-1 font-medium text-fg-subtle text-xs">
                  {q ? "Pages" : "Recent"}
                </span>
                {results.length > 0 ? (
                  <div id={listId} role="listbox" aria-labelledby={`${listId}-label`} className="flex flex-col">
                    {results.map((p, i) => (
                      <button
                        key={p.id}
                        type="button"
                        id={`${listId}-${p.id}`}
                        role="option"
                        // Not a tab stop: the input keeps focus and points at this row through aria-activedescendant.
                        tabIndex={-1}
                        aria-selected={i === active}
                        // A mousedown here would otherwise take focus from the input before the click lands.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => go(p.id)}
                        onMouseMove={() => setActive(i)}
                        className={cn("flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-start", i === active && "bg-bg-subtle-pressed")}
                      >
                        <FileText aria-hidden className="size-4 shrink-0 text-fg-subtle" />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-sm">{p.title}</span>
                          <span className={cn("text-xs", i === active ? "text-fg-normal" : "text-fg-subtle")}>{spaceOf(p).name}</span>
                        </span>
                        {i === active && <CornerDownLeft aria-hidden className="ms-auto size-4 shrink-0 text-fg-subtle" />}
                      </button>
                    ))}
                  </div>
                ) : (
                  <Muted className="px-2 py-6 text-center">No pages match “{query.trim()}”.</Muted>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 border-border-normal border-t px-4 py-2 text-fg-subtle text-xs">
                <span>↑ ↓ to move</span>
                <span>Enter to open</span>
                <span>Esc to close</span>
              </div>
            </div>
          </Modal>
        )}
      </DocsFrame>
    );
  },
  play: async () => {
    const field = await screen.findByRole("combobox", { name: "Search pages" });
    await userEvent.type(field, "roll");
    await expect(await screen.findByRole("option", { name: /Roll back a deploy/, selected: true })).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(within(document.body).queryByRole("dialog")).toBeNull();
  },
};
