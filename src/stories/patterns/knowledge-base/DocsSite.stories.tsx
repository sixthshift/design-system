import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Code } from "@sixthshift/design-system/code";
import { Heading } from "@sixthshift/design-system/heading";
import { Lead } from "@sixthshift/design-system/lead";
import { Muted } from "@sixthshift/design-system/muted";
import { NavList, NavListGroup, NavListItem } from "@sixthshift/design-system/nav-list";
import { Select } from "@sixthshift/design-system/select";
import { Sheet } from "@sixthshift/design-system/sheet";
import type { Meta, StoryObj } from "@storybook/react";
import { ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { useState } from "react";
import { expect, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { OnThisPage } from "./parts";

const meta = {
  title: "Patterns/Knowledge base/Docs site",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/** Product docs are written to be read in order, so the tree is a fixed outline, not a wiki that anyone grows. */
const OUTLINE = [
  { title: "Getting started", pages: ["Introduction", "Install the CLI", "Quick start"] },
  { title: "Guides", pages: ["Deploy a project", "Custom domains", "Environment variables", "Preview deploys"] },
  { title: "Reference", pages: ["CLI commands", "Config file", "REST API", "Limits"] },
];
const ORDER = OUTLINE.flatMap((group) => group.pages);
const CURRENT = "Quick start";
const slug = (title: string) => title.toLowerCase().replace(/\s+/g, "-");

const SECTIONS = [
  { id: "log-in", title: "Log in" },
  { id: "link", title: "Link a folder" },
  { id: "deploy", title: "Deploy" },
];

function Outline() {
  return (
    <NavList aria-label="Documentation">
      {OUTLINE.map((group) => (
        <NavListGroup key={group.title} title={group.title}>
          {group.pages.map((title) => (
            <NavListItem key={title} href={`#${slug(title)}`} current={title === CURRENT}>
              {title}
            </NavListItem>
          ))}
        </NavListGroup>
      ))}
    </NavList>
  );
}

function Terminal({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-md border border-border-normal bg-bg-subtle p-4 font-mono text-sm">
      <code>{children}</code>
    </pre>
  );
}

/**
 * **Use for** product documentation: a fixed outline written by a few people
 * and read by many, often in order. There's no front page to choose from; the
 * docs open on their first page with the whole outline beside it, because
 * the outline is the map.
 *
 * - **The outline always visible**, in titled groups that go from first
 *   steps to reference. On a phone it sits behind a Menu button.
 * - **A version picker above it**, for docs that have to match what people
 *   have installed.
 * - **Previous and Next at the end of every page**, in outline order, for
 *   people reading through.
 * - **No author or edit date.** These pages speak for the product, not for
 *   whoever last edited them.
 */
export const DocsSite: StoryObj = {
  name: "Docs site",
  render: () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [version, setVersion] = useState("3");
    const at = ORDER.indexOf(CURRENT);
    const previous = ORDER[at - 1];
    const next = ORDER[at + 1];
    return (
      <DocsFrame>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[14rem_minmax(0,1fr)_10rem]">
          <aside className="flex flex-col gap-4 max-lg:hidden">
            <Select
              aria-label="Version"
              size="sm"
              value={version}
              onValueChange={setVersion}
              options={[
                { value: "3", label: "v3 (latest)" },
                { value: "2", label: "v2" },
              ]}
            />
            <Outline />
          </aside>

          <article className="flex min-w-0 max-w-2xl flex-col gap-8">
            <div className="flex flex-col gap-3">
              <Button variant="ghost" intent="neutral" size="sm" className="self-start lg:hidden" onClick={() => setMenuOpen(true)}>
                <Menu aria-hidden />
                Menu
              </Button>
              <Muted>Getting started</Muted>
              <Heading as="h1">{CURRENT}</Heading>
              <Lead>Go from nothing to a live URL in about five minutes, all from your terminal.</Lead>
            </div>

            <section aria-labelledby="log-in" className="flex flex-col gap-3">
              <Heading as="h2" id="log-in" className="scroll-mt-6 text-xl">
                Log in
              </Heading>
              <Body>
                With the{" "}
                <Button asChild inline intent="brand">
                  <a href="#install-the-cli">CLI installed</a>
                </Button>
                , log in. It opens your browser to confirm.
              </Body>
              <Terminal>acme login</Terminal>
            </section>
            <section aria-labelledby="link" className="flex flex-col gap-3">
              <Heading as="h2" id="link" className="scroll-mt-6 text-xl">
                Link a folder
              </Heading>
              <Body>
                From your project's folder, link it to a new project. This writes an <Code>acme.toml</Code> you should commit.
              </Body>
              <Terminal>acme link --new</Terminal>
            </section>
            <section aria-labelledby="deploy" className="flex flex-col gap-3">
              <Heading as="h2" id="deploy" className="scroll-mt-6 text-xl">
                Deploy
              </Heading>
              <Body>Deploy, and the CLI prints the URL when it's live.</Body>
              <Terminal>acme deploy</Terminal>
            </section>

            <nav aria-label="Previous and next" className="grid gap-3 border-border-normal border-t pt-6 sm:grid-cols-2">
              {previous && (
                <a
                  href={`#${slug(previous)}`}
                  className="focus-visible:focus-ring flex flex-col gap-1 rounded-lg border border-border-normal p-4 hover:bg-bg-subtle-hovered"
                >
                  <span className="flex items-center gap-1 text-fg-subtle text-xs">
                    <ChevronLeft aria-hidden className="size-3 rtl:rotate-180" />
                    Previous
                  </span>
                  <span className="font-medium text-sm">{previous}</span>
                </a>
              )}
              {next && (
                <a
                  href={`#${slug(next)}`}
                  className="focus-visible:focus-ring flex flex-col items-end gap-1 rounded-lg border border-border-normal p-4 text-end hover:bg-bg-subtle-hovered sm:col-start-2"
                >
                  <span className="flex items-center gap-1 text-fg-subtle text-xs">
                    Next
                    <ChevronRight aria-hidden className="size-3 rtl:rotate-180" />
                  </span>
                  <span className="font-medium text-sm">{next}</span>
                </a>
              )}
            </nav>
          </article>

          <div className="max-lg:hidden">
            <div className="sticky top-6">
              <OnThisPage sections={SECTIONS} />
            </div>
          </div>
        </div>

        {menuOpen && (
          <Sheet open onOpenChange={setMenuOpen} side="left" size="sm" closable>
            <Sheet.Header>Documentation</Sheet.Header>
            <Sheet.Body>
              <Outline />
            </Sheet.Body>
          </Sheet>
        )}
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    // Next follows the outline: from the end of one group to the start of the next.
    const next = within(within(canvasElement).getByRole("navigation", { name: "Previous and next" }));
    await expect(next.getByRole("link", { name: /Next/ })).toHaveAttribute("href", "#deploy-a-project");
  },
};
