import { Button } from "@sixthshift/design-system/button";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { Select } from "@sixthshift/design-system/select";
import { cn } from "@sixthshift/design-system/utils";
import type { Meta, StoryObj } from "@storybook/react";
import { SearchX } from "lucide-react";
import { Fragment, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { PAGES, SPACES, spaceOf } from "./fixtures";

const meta = {
  title: "Patterns/Knowledge base/Search results",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/** The text with every match of `query` marked, so people see why a result came up. */
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (
    <>
      {text.split(new RegExp(`(${escaped})`, "gi")).map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="bg-transparent font-semibold text-inherit">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

/**
 * **Use for** everything a search found, when the suggestions weren't
 * enough. People scan titles, so each result is a title, where it lives,
 * who last edited it, and the sentence that matched.
 *
 * - **The query stays in the field**, editable, with the count beside it.
 * - **Matches marked in bold**, not in colour: bold reads on every theme.
 * - **Narrow by space**, with a count on each so nobody picks an empty one.
 *   A list beside the results on a wide screen, a Select on a phone.
 * - **Nothing found says so and offers a way on**: search every space, or
 *   write the page that's missing.
 */
export const SearchResults: StoryObj = {
  name: "Search results",
  render: () => {
    const [query, setQuery] = useState("deploy");
    const [space, setSpace] = useState("all");
    const q = query.trim().toLowerCase();
    const matching = PAGES.filter((p) => !q || `${p.title} ${p.summary}`.toLowerCase().includes(q));
    const results = matching.filter((p) => space === "all" || p.space === space);
    const spaces = [
      { value: "all", label: "All spaces", count: matching.length },
      ...SPACES.map((s) => ({ value: s.id, label: s.name, count: matching.filter((p) => p.space === s.id).length })),
    ];
    const spaceName = spaces.find((s) => s.value === space)?.label;
    return (
      <DocsFrame>
        <div className="mx-auto flex max-w-5xl flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Heading as="h1" className="text-3xl">
              Search
            </Heading>
            <SearchInput
              size="lg"
              aria-label="Search docs"
              placeholder="Search pages…"
              value={query}
              onValueChange={setQuery}
              onSubmit={(_, event) => event.preventDefault()}
            />
            <Muted role="status">
              {results.length} {results.length === 1 ? "page" : "pages"}
              {q && <> for “{query.trim()}”</>}
              {space !== "all" && <> in {spaceName}</>}
            </Muted>
          </div>

          <div className="grid gap-8 md:grid-cols-[12rem_minmax(0,1fr)]">
            <nav aria-label="Filter by space" className="max-md:hidden">
              <ul className="flex flex-col gap-1">
                {spaces.map((t) => (
                  <li key={t.value}>
                    <button
                      type="button"
                      aria-pressed={t.value === space}
                      onClick={() => setSpace(t.value)}
                      className={cn(
                        "focus-visible:focus-ring flex w-full items-center justify-between gap-2 rounded-md px-3 py-1.5 text-start text-sm transition-colors hover:bg-bg-subtle-hovered",
                        t.value === space && "bg-bg-subtle-pressed font-medium"
                      )}
                    >
                      {t.label}
                      <span className={cn("text-xs", t.value === space ? "text-fg-normal" : "text-fg-subtle")}>{t.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <Select
              aria-label="Space"
              className="md:hidden"
              value={space}
              onValueChange={setSpace}
              options={spaces.map((t) => ({ value: t.value, label: `${t.label} (${t.count})` }))}
            />

            {results.length > 0 ? (
              <ul className="flex flex-col divide-y divide-border-normal">
                {results.map((p) => (
                  <li key={p.id} className="flex flex-col gap-1 py-4 first:pt-0">
                    <a href={`#${p.id}`} className="focus-visible:focus-ring self-start rounded-sm font-medium text-fg-brand hover:underline">
                      <Highlight text={p.title} query={query.trim()} />
                    </a>
                    <span className="text-fg-subtle text-xs">
                      {spaceOf(p).name} · Edited by {p.editedBy} {p.edited.toLowerCase()}
                    </span>
                    <Muted>
                      <Highlight text={p.summary} query={query.trim()} />
                    </Muted>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-3 py-12 text-center">
                <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-bg-subtle text-fg-subtle">
                  <SearchX />
                </span>
                <Heading as="h2" className="text-lg">
                  No pages found
                </Heading>
                <Muted>Try fewer or different words{space !== "all" && ", or search every space"}. If the page doesn't exist yet, you could write it.</Muted>
                <div className="flex flex-wrap justify-center gap-2">
                  {space !== "all" && (
                    <Button variant="outline" intent="neutral" onClick={() => setSpace("all")}>
                      Search All Spaces
                    </Button>
                  )}
                  <Button variant="outline" intent="neutral">
                    New Page
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Search docs" });
    await userEvent.clear(field);
    await userEvent.type(field, "zebra");
    await expect(await canvas.findByRole("heading", { name: "No pages found" })).toBeVisible();
  },
};
