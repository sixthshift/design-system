import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { Switch } from "@sixthshift/design-system/switch";
import type { Meta, StoryObj } from "@storybook/react";
import { Pin, Plus } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { childrenOf, type Page, page, pagesIn, STALE_AFTER_DAYS, space as spaceById } from "./fixtures";

const meta = {
  title: "Patterns/Knowledge base/Space overview",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const PINNED = ["architecture", "on-call", "deploys"].map(page);

/**
 * **Use for** the front page of one space, and for the people who look
 * after it. Readers get the few pages the owners want everyone to start
 * with; owners get every page in one table, with the ones going stale
 * flagged so they get checked before someone trusts them.
 *
 * - **Who owns the space**, so readers know who to ask and owners know it's
 *   theirs.
 * - **Pinned pages as cards** at the top: chosen by the owners, not by
 *   traffic.
 * - **Every page in a table**, child pages indented under their parent,
 *   sortable by last edit.
 * - **"Needs review" on anything untouched for two months**, with a switch
 *   to show only those.
 */
export const SpaceOverview: StoryObj = {
  name: "Space overview",
  render: () => {
    const space = spaceById("engineering");
    const [staleOnly, setStaleOnly] = useState(false);
    const all = pagesIn(space.id)
      .filter((p) => !p.parent)
      .flatMap((top) => [top, ...childrenOf(top.id)]);
    const stale = (p: Page) => p.editedDays >= STALE_AFTER_DAYS;
    const rows = staleOnly ? all.filter(stale) : all;
    const columns: DataTableColumn<Page>[] = [
      {
        id: "title",
        header: "Page",
        // Indented under its parent, unless filtering has hidden the parent.
        cell: (p) => (
          <span className={p.parent && !staleOnly ? "ps-6" : undefined}>
            <a href={`#${p.id}`} className="focus-visible:focus-ring rounded-sm font-medium hover:underline">
              {p.title}
            </a>
          </span>
        ),
      },
      {
        // One column for who and when, so the table fits a phone without scrolling sideways.
        id: "edited",
        header: "Last edited",
        sortValue: (p) => p.editedDays,
        cell: (p) => (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-2">
              <Avatar name={p.editedBy} size="sm" aria-hidden />
              <span className="flex flex-col">
                <span className="whitespace-nowrap">{p.edited}</span>
                <Muted as="span" className="whitespace-nowrap text-xs">
                  by {p.editedBy}
                </Muted>
              </span>
            </span>
            {stale(p) && (
              <Badge intent="warning" variant="soft">
                Needs review
              </Badge>
            )}
          </span>
        ),
      },
    ];
    const staleCount = all.filter(stale).length;
    return (
      <DocsFrame>
        <div className="mx-auto flex max-w-5xl flex-col gap-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex gap-4">
              <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-bg-subtle text-fg-subtle [&_svg]:size-6">
                {space.icon}
              </span>
              <div className="flex flex-col gap-1">
                <Heading as="h1" className="text-3xl">
                  {space.name}
                </Heading>
                <Muted>{space.description}</Muted>
                <span className="flex items-center gap-2 pt-1 text-fg-subtle text-xs">
                  <Avatar name="Jordan Lee" size="sm" aria-hidden />
                  Owned by the Platform team · Jordan Lee
                </span>
              </div>
            </div>
            <Button intent="brand">
              <Plus aria-hidden />
              New Page
            </Button>
          </div>

          <section aria-labelledby="pinned" className="flex flex-col gap-3">
            <Heading as="h2" id="pinned" className="flex items-center gap-2 text-lg">
              <Pin aria-hidden className="size-4 text-fg-subtle" />
              Start here
            </Heading>
            <ul className="grid gap-3 sm:grid-cols-3">
              {PINNED.map((p) => (
                <li key={p.id}>
                  <a
                    href={`#${p.id}`}
                    className="focus-visible:focus-ring flex h-full flex-col gap-1 rounded-lg border border-border-normal bg-bg-surface p-4 transition-colors hover:bg-bg-subtle-hovered"
                  >
                    <span className="font-medium text-sm">{p.title}</span>
                    <Muted as="span" className="text-xs">
                      {p.summary}
                    </Muted>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="all-pages" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Heading as="h2" id="all-pages" className="text-lg">
                All pages
              </Heading>
              <Switch checked={staleOnly} onCheckedChange={setStaleOnly} label={`Only needs review (${staleCount})`} />
            </div>
            <Card>
              <DataTable columns={columns} rows={rows} getRowId={(p) => p.id} caption={`Pages in ${space.name}`} />
            </Card>
          </section>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("switch", { name: /Only needs review/ }));
    await expect(canvas.getByRole("link", { name: "Runbook: database failover" })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Feature flags" })).toBeNull();
  },
};
