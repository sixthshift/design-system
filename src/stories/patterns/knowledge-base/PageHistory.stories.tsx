import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "@sixthshift/design-system/breadcrumb";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import type { Meta, StoryObj } from "@storybook/react";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";

const meta = {
  title: "Patterns/Knowledge base/Page history",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Line = { kind: "same" | "added" | "removed"; text: string };
type Version = { id: string; who: string; when: string; note: string; changes: Line[] };

/** Each version with what it changed from the one before. Newest first. */
const VERSIONS: Version[] = [
  {
    id: "v7",
    who: "Ana López",
    when: "Yesterday at 16:20",
    note: "Migrations need platform approval",
    changes: [
      { kind: "same", text: "## Who approves" },
      { kind: "removed", text: "Nobody: the review on the pull request is the approval." },
      { kind: "added", text: "Nobody, for ordinary changes: the review on the pull request is the approval." },
      { kind: "added", text: "Database migrations wait for someone from the platform team to press Continue." },
    ],
  },
  {
    id: "v6",
    who: "Jordan Lee",
    when: "5 days ago",
    note: "Canary is now 10%",
    changes: [
      { kind: "same", text: "## The pipeline" },
      { kind: "removed", text: "If they pass, it goes to 5% of production, then all of it after thirty minutes." },
      { kind: "added", text: "If they pass, it goes to 10% of production, then all of it after fifteen quiet minutes." },
    ],
  },
  {
    id: "v5",
    who: "Ana López",
    when: "3 weeks ago",
    note: "Add a section on stopping a deploy",
    changes: [
      { kind: "added", text: "## Stopping a deploy" },
      { kind: "added", text: "Anyone can stop a deploy while it's on 10%: open it and choose Stop." },
    ],
  },
  {
    id: "v1",
    who: "Sam Okafor",
    when: "8 months ago",
    note: "Created the page",
    changes: [{ kind: "added", text: "# How we deploy" }],
  },
];

const MARK = { same: " ", added: "+", removed: "−" } as const;
const LABEL = { same: "Unchanged", added: "Added", removed: "Removed" } as const;

/**
 * **Use for** seeing how a page got to where it is, and putting back an
 * earlier version when an edit went wrong. On a wiki anyone can change a
 * page, and this is what makes that safe.
 *
 * - **Every version, newest first**: who, when, and their one-line note.
 *   The current one is marked.
 * - **What a version changed**, beside the list: removed lines, then the
 *   lines that replaced them. Marked with − and + as well as colour, and
 *   named for screen readers.
 * - **Restore makes a new version** rather than deleting the newer ones, so
 *   restoring can be undone too.
 * - On a phone the list stacks above the changes.
 */
export const PageHistory: StoryObj = {
  name: "Page history",
  render: () => {
    const [selected, setSelected] = useState("v7");
    const version = VERSIONS.find((v) => v.id === selected) ?? VERSIONS[0];
    const current = VERSIONS[0]?.id;
    return (
      <DocsFrame>
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Breadcrumb>
              <BreadcrumbLink href="#engineering">Engineering</BreadcrumbLink>
              <BreadcrumbLink href="#deploys">How we deploy</BreadcrumbLink>
              <BreadcrumbPage>History</BreadcrumbPage>
            </Breadcrumb>
            <Heading as="h1" className="text-3xl">
              History of How we deploy
            </Heading>
          </div>

          <div className="grid gap-6 md:grid-cols-[18rem_minmax(0,1fr)]">
            <ul aria-label="Versions" className="flex flex-col gap-1">
              {VERSIONS.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    aria-pressed={v.id === selected}
                    onClick={() => setSelected(v.id)}
                    className={cn(
                      "focus-visible:focus-ring flex w-full items-start gap-3 rounded-md px-3 py-2 text-start transition-colors hover:bg-bg-subtle-hovered",
                      v.id === selected && "bg-bg-subtle-pressed"
                    )}
                  >
                    <Avatar name={v.who} size="sm" aria-hidden />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-medium text-sm">{v.note}</span>
                      <span className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-xs", v.id === selected ? "text-fg-normal" : "text-fg-subtle")}>
                        {v.who} · {v.when}
                        {v.id === current && (
                          <Badge intent="success" variant="soft">
                            Current
                          </Badge>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {version && (
              <section aria-labelledby="changes" className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <Heading as="h2" id="changes" className="text-lg">
                      {version.note}
                    </Heading>
                    <Muted>
                      {version.who} · {version.when}
                    </Muted>
                  </div>
                  {version.id !== current && (
                    <Button variant="outline" intent="neutral" size="sm">
                      <RotateCcw aria-hidden />
                      Restore this version
                    </Button>
                  )}
                </div>
                <Card size="sm">
                  <ol aria-label="Changes" className="flex flex-col font-mono text-sm">
                    {version.changes.map((line, i) => (
                      <li
                        key={i}
                        className={cn(
                          "flex gap-3 rounded-sm px-2 py-1",
                          line.kind === "added" && "bg-bg-success-subtle",
                          line.kind === "removed" && "bg-bg-danger-subtle"
                        )}
                      >
                        <span aria-hidden className="w-3 shrink-0 select-none">
                          {MARK[line.kind]}
                        </span>
                        <span className="sr-only">{LABEL[line.kind]}: </span>
                        <span className="min-w-0 whitespace-pre-wrap break-words">{line.text}</span>
                      </li>
                    ))}
                  </ol>
                </Card>
              </section>
            )}
          </div>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Canary is now 10%/ }));
    await expect(await canvas.findByRole("heading", { name: "Canary is now 10%" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Restore this version" })).toBeVisible();
  },
};
