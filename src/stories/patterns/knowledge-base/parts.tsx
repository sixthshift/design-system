/**
 * Pieces the knowledge base pages share, so the alternatives differ only in
 * what they're showing: the layout around a page, not the page itself.
 */
import { Avatar } from "@sixthshift/design-system/avatar";
import { Body } from "@sixthshift/design-system/body";
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "@sixthshift/design-system/breadcrumb";
import { Button } from "@sixthshift/design-system/button";
import { Code } from "@sixthshift/design-system/code";
import { Heading } from "@sixthshift/design-system/heading";
import { Lead } from "@sixthshift/design-system/lead";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { NavList, NavListGroup, NavListItem } from "@sixthshift/design-system/nav-list";
import { ChevronRight, FileText, History, Link2, Pencil, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { childrenOf, type Page, page, pagesIn, type Space, spaceOf } from "./fixtures";

/** The space's pages as a tree: top-level pages, each followed by its children, indented. */
export function PageTree({ space, current }: { space: Space; current: string }) {
  return (
    <NavList aria-label={`Pages in ${space.name}`}>
      <NavListGroup title={space.name}>
        {pagesIn(space.id)
          .filter((p) => !p.parent)
          .flatMap((top) => [top, ...childrenOf(top.id)])
          .map((p) => (
            <NavListItem key={p.id} href={`#${p.id}`} current={p.id === current} className={p.parent ? "ps-7" : undefined}>
              {p.title}
            </NavListItem>
          ))}
      </NavListGroup>
    </NavList>
  );
}

/** Copy link, confirmed where the button was rather than in a toast. The clipboard call is left out of the sample. */
export function CopyLink() {
  const [copied, setCopied] = useState(false);
  return (
    <Button size="sm" variant="ghost" intent="neutral" onClick={() => setCopied(true)}>
      <Link2 aria-hidden />
      <span aria-live="polite">{copied ? "Link Copied" : "Copy Link"}</span>
    </Button>
  );
}

/** "Edited by Ana López yesterday", with their avatar: on a wiki, how readers judge whether to trust a page. */
export function EditedBy({ page: p }: { page: Page }) {
  return (
    <span className="flex items-center gap-2">
      <Avatar name={p.editedBy} size="sm" aria-hidden />
      <Muted as="span">
        Edited by {p.editedBy} {p.edited.toLowerCase()}
      </Muted>
    </span>
  );
}

/** Breadcrumb, title, who edited it, the page's actions, and its one-sentence summary. */
export function PageHeader({ page: p }: { page: Page }) {
  const space = spaceOf(p);
  const parent = p.parent ? page(p.parent) : undefined;
  return (
    <div className="flex flex-col gap-3">
      <Breadcrumb>
        <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
        <BreadcrumbLink href={`#${space.id}`}>{space.name}</BreadcrumbLink>
        {parent && <BreadcrumbLink href={`#${parent.id}`}>{parent.title}</BreadcrumbLink>}
        <BreadcrumbPage>{p.title}</BreadcrumbPage>
      </Breadcrumb>
      <Heading as="h1">{p.title}</Heading>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <EditedBy page={p} />
        <span className="flex flex-wrap gap-1">
          <CopyLink />
          <Button size="sm" variant="ghost" intent="neutral">
            <History aria-hidden />
            History
          </Button>
          <Button size="sm" variant="outline" intent="neutral">
            <Pencil aria-hidden />
            Edit
          </Button>
        </span>
      </div>
      <Lead>{p.summary}</Lead>
    </div>
  );
}

/** The headings of the sample page, for "On this page". */
export const DEPLOYS_SECTIONS = [
  { id: "pipeline", title: "The pipeline" },
  { id: "approvals", title: "Who approves" },
  { id: "stop", title: "Stopping a deploy" },
];

/** The body of the sample page, "How we deploy": steps, prose, and one warning. */
export function DeploysBody() {
  return (
    <>
      <section aria-labelledby="pipeline" className="flex flex-col gap-3">
        <Heading as="h2" id="pipeline" className="scroll-mt-6 text-xl">
          The pipeline
        </Heading>
        <Body>Every merge to main deploys on its own. You don't need to do anything, but it helps to know the steps.</Body>
        <ol className="flex list-decimal flex-col gap-2 ps-5 text-sm">
          <li>CI runs the tests and builds one image, tagged with the commit.</li>
          <li>
            The image goes to staging, and the smoke tests run against <Code>staging.acme.example</Code>.
          </li>
          <li>If they pass, it goes to 10% of production, then all of it after fifteen quiet minutes.</li>
        </ol>
      </section>
      <section aria-labelledby="approvals" className="flex flex-col gap-3">
        <Heading as="h2" id="approvals" className="scroll-mt-6 text-xl">
          Who approves
        </Heading>
        <Body>
          Nobody, for ordinary changes: the review on the pull request is the approval. Database migrations are the exception. They wait for someone from the
          platform team to press Continue in the deploy.
        </Body>
      </section>
      <section aria-labelledby="stop" className="flex flex-col gap-3">
        <Heading as="h2" id="stop" className="scroll-mt-6 text-xl">
          Stopping a deploy
        </Heading>
        <Body>Anyone can stop a deploy while it's on 10%: open it and choose Stop. Traffic goes back to the previous version within a minute.</Body>
        <Message intent="warning" icon={<TriangleAlert />} title="Stopping doesn't undo a migration.">
          If the deploy has already changed the database, stopping it leaves the new schema behind. Ask in #platform before you stop one that has.
        </Message>
      </section>
    </>
  );
}

/** "On this page": the page's headings, to jump to. */
export function OnThisPage({ sections }: { sections: readonly { id: string; title: string }[] }) {
  return (
    <nav aria-labelledby="on-this-page" className="flex flex-col gap-2">
      <span id="on-this-page" className="font-medium text-fg-subtle text-xs uppercase tracking-wide">
        On this page
      </span>
      <ul className="flex flex-col gap-1.5 border-border-normal border-s ps-3 text-sm">
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="focus-visible:focus-ring rounded-sm text-fg-subtle hover:text-fg-normal">
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The pages under this one, at the end where reading stops and the next question starts. */
export function ChildPages({ of }: { of: string }) {
  const children = childrenOf(of);
  if (children.length === 0) return null;
  return (
    <section aria-labelledby="children" className="flex flex-col gap-3">
      <Heading as="h2" id="children" className="text-base">
        Pages under this one
      </Heading>
      <ul className="flex flex-col gap-2">
        {children.map((child) => (
          <li key={child.id}>
            <a
              href={`#${child.id}`}
              className="focus-visible:focus-ring flex items-center gap-3 rounded-lg border border-border-normal bg-bg-surface p-4 transition-colors hover:bg-bg-subtle-hovered"
            >
              <FileText aria-hidden className="size-4 shrink-0 text-fg-subtle" />
              <span className="flex min-w-0 flex-col">
                <span className="font-medium text-sm">{child.title}</span>
                <Muted as="span" className="text-xs">
                  {child.summary}
                </Muted>
              </span>
              <ChevronRight aria-hidden className="ms-auto size-4 shrink-0 text-fg-subtle rtl:rotate-180" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
