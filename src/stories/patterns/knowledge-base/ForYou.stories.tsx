import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { NavList, NavListGroup, NavListItem } from "@sixthshift/design-system/nav-list";
import { Tabs } from "@sixthshift/design-system/tabs";
import type { Meta, StoryObj } from "@storybook/react";
import { Clock, FileText, Home, Star } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { type Page, page, SPACES, spaceOf } from "./fixtures";

const meta = {
  title: "Patterns/Knowledge base/For you",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const VIEWED = ["architecture", "on-call", "incident", "roadmap", "expenses"].map(page);
const STARRED = ["deploys", "decisions", "runbook-db"].map(page);
const DRAFTS = [
  { id: "draft-search", title: "Search ranking: proposal", space: "product", edited: "Edited 20 min ago" },
  { id: "draft-q3", title: "Q3 planning notes", space: "product", edited: "Edited yesterday" },
];
const REVIEWS = [
  { page: page("feature-flags"), from: "Sam Okafor", asked: "2 h ago" },
  { page: page("escalation"), from: "Priya Nair", asked: "Yesterday" },
];

function PageRows({ pages }: { pages: Page[] }) {
  return (
    <ul className="flex flex-col divide-y divide-border-normal">
      {pages.map((p) => (
        <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <FileText aria-hidden className="size-4 shrink-0 text-fg-subtle" />
          <span className="flex min-w-0 flex-col">
            <a href={`#${p.id}`} className="focus-visible:focus-ring self-start rounded-sm font-medium text-sm hover:underline">
              {p.title}
            </a>
            <span className="text-fg-subtle text-xs">
              {spaceOf(p).name} · edited {p.edited.toLowerCase()}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * **Use for** an internal wiki people open every day. The front page is
 * about you, not the wiki: the pages you were just in, the ones you keep
 * coming back to, what you're writing, and what's waiting on you.
 *
 * - **Waiting for you first**: review requests are the only thing here
 *   someone else is blocked on.
 * - **Recent, Starred and Drafts as tabs**, each with a count, opening on
 *   Recent: the page you closed a minute ago is the likeliest one you want.
 * - **Your spaces in the sidebar**, for when it's none of the above. On a
 *   phone the sidebar goes: what's personal is in the main column.
 */
export const ForYou: StoryObj = {
  name: "For you",
  render: () => (
    <DocsFrame>
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="max-md:hidden">
          <NavList aria-label="Docs">
            <NavListGroup>
              <NavListItem href="#for-you" icon={<Home />} current>
                For you
              </NavListItem>
              <NavListItem href="#starred" icon={<Star />}>
                Starred
              </NavListItem>
              <NavListItem href="#recent" icon={<Clock />}>
                Recent
              </NavListItem>
            </NavListGroup>
            <NavListGroup title="Spaces">
              {SPACES.map((space) => (
                <NavListItem key={space.id} href={`#${space.id}`} icon={space.icon}>
                  {space.name}
                </NavListItem>
              ))}
            </NavListGroup>
          </NavList>
        </aside>

        <div className="flex min-w-0 max-w-3xl flex-col gap-8">
          <Heading as="h1" className="text-3xl">
            Good morning, Mei
          </Heading>

          <section aria-labelledby="waiting" className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Heading as="h2" id="waiting" className="text-lg">
                Waiting for your review
              </Heading>
              <Badge intent="brand" variant="soft">
                {REVIEWS.length}
              </Badge>
            </div>
            <Card>
              <ul className="flex flex-col divide-y divide-border-normal">
                {REVIEWS.map((r) => (
                  <li key={r.page.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar name={r.from} size="sm" aria-hidden />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-medium text-sm">{r.page.title}</span>
                      <Muted as="span" className="text-xs">
                        {r.from} asked {r.asked.toLowerCase()}
                      </Muted>
                    </span>
                    <Button size="sm" variant="outline" intent="neutral" aria-label={`Review ${r.page.title}`}>
                      Review
                    </Button>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <Tabs
            defaultValue="recent"
            items={[
              { value: "recent", label: "Recently viewed", content: <PageRows pages={VIEWED} /> },
              { value: "starred", label: "Starred", badge: STARRED.length, content: <PageRows pages={STARRED} /> },
              {
                value: "drafts",
                label: "Drafts",
                badge: DRAFTS.length,
                content: (
                  <ul className="flex flex-col divide-y divide-border-normal">
                    {DRAFTS.map((d) => (
                      <li key={d.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                        <FileText aria-hidden className="size-4 shrink-0 text-fg-subtle" />
                        <span className="flex min-w-0 flex-col">
                          <a href={`#${d.id}`} className="focus-visible:focus-ring self-start rounded-sm font-medium text-sm hover:underline">
                            {d.title}
                          </a>
                          <span className="text-fg-subtle text-xs">
                            Draft in {SPACES.find((s) => s.id === d.space)?.name} · {d.edited.toLowerCase()}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          >
            <div className="flex flex-col gap-4">
              <Tabs.List />
              <Tabs.Panels />
            </div>
          </Tabs>
        </div>
      </div>
    </DocsFrame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /Drafts/ }));
    await expect(await canvas.findByRole("link", { name: "Search ranking: proposal" })).toBeVisible();
  },
};
