import { Avatar } from "@sixthshift/design-system/avatar";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Lead } from "@sixthshift/design-system/lead";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { PAGES, page, pagesIn, RECENT, SPACES, spaceOf } from "./fixtures";

const meta = {
  title: "Patterns/Knowledge base/Search home",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** the front page of a wiki that many teams share. Most people
 * arrive looking for one page, so search comes first; spaces are for
 * browsing, and recent edits show the knowledge base is alive.
 *
 * - **One search field, large and first**, suggesting page titles as you
 *   type. Enter with no suggestion picked goes to the full results.
 * - **Spaces as cards**: a name, one line on what's inside, and how many
 *   pages, so an empty space never looks like a promise.
 * - **Recently updated, with who and when.** On a wiki, an edit is news:
 *   it's how people learn a process changed.
 */
export const SearchHome: StoryObj = {
  name: "Search home",
  render: () => {
    const [query, setQuery] = useState("");
    const typed = query.trim().toLowerCase();
    const suggestions = typed
      ? PAGES.filter((p) => p.title.toLowerCase().includes(typed))
          .slice(0, 5)
          .map((p) => ({ value: p.title, id: p.id }))
      : [];
    return (
      <DocsFrame>
        <div className="mx-auto flex max-w-5xl flex-col gap-12">
          <section className="flex flex-col items-center gap-4 text-center">
            <Heading as="h1">What are you looking for?</Heading>
            <Lead>Search every space, or browse one below.</Lead>
            <SearchInput
              size="lg"
              className="w-full max-w-xl"
              aria-label="Search docs"
              placeholder="Search pages…"
              value={query}
              onValueChange={setQuery}
              suggestions={suggestions}
              suggestionsLabel="Matching pages"
              emptyMessage="No titles match. Press Enter to search every page."
            />
          </section>

          <section aria-labelledby="spaces" className="flex flex-col gap-4">
            <Heading as="h2" id="spaces" className="text-xl">
              Spaces
            </Heading>
            <ul className="grid gap-4 sm:grid-cols-2">
              {SPACES.map((space) => (
                <li key={space.id}>
                  <a
                    href={`#${space.id}`}
                    className="focus-visible:focus-ring flex h-full gap-4 rounded-lg border border-border-normal bg-bg-surface p-5 transition-colors hover:bg-bg-subtle-hovered"
                  >
                    <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-md bg-bg-subtle text-fg-subtle [&_svg]:size-5">
                      {space.icon}
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="font-semibold">{space.name}</span>
                      <Muted as="span">{space.description}</Muted>
                      <span className="text-fg-subtle text-xs">{pagesIn(space.id).length} pages</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="recent" className="flex flex-col gap-4">
            <Heading as="h2" id="recent" className="text-xl">
              Recently updated
            </Heading>
            <Card>
              <ul className="flex flex-col divide-y divide-border-normal">
                {RECENT.map((id) => {
                  const p = page(id);
                  return (
                    <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <Avatar name={p.editedBy} size="sm" aria-hidden />
                      <span className="flex min-w-0 flex-col">
                        <a href={`#${p.id}`} className="focus-visible:focus-ring self-start rounded-sm font-medium hover:underline">
                          {p.title}
                        </a>
                        <span className="text-fg-subtle text-xs">
                          {p.editedBy} · {p.edited.toLowerCase()} · {spaceOf(p).name}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox", { name: "Search docs" }), "deploy");
    await expect(await screen.findByRole("option", { name: "How we deploy" })).toBeVisible();
  },
};
