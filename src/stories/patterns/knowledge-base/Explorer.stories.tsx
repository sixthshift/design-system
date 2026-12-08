import { cn } from "@sixthshift/design-system/utils";
import type { Meta, StoryObj } from "@storybook/react";
import { ChevronRight, FileText } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { childrenOf, type Page, page, pagesIn, SPACES } from "./fixtures";
import { ChildPages, DeploysBody, PageHeader } from "./parts";

const meta = {
  title: "Patterns/Knowledge base/Explorer",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/** The chevron button that opens and closes one branch. Named for the branch, since it shows no text. */
function Toggle({ open, label, onClick }: { open: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`${open ? "Collapse" : "Expand"} ${label}`}
      onClick={onClick}
      className="focus-visible:focus-ring flex size-6 shrink-0 items-center justify-center rounded-sm text-fg-subtle hover:bg-bg-subtle-hovered"
    >
      <ChevronRight aria-hidden className={cn("size-4 transition-transform rtl:rotate-180", open && "rotate-90 rtl:rotate-90")} />
    </button>
  );
}

const rowLink = "focus-visible:focus-ring flex min-w-0 flex-1 items-center gap-2 truncate rounded-sm px-1.5 py-1 text-sm hover:bg-bg-subtle-hovered";

function PageNode({ page: p, current, open, toggle }: { page: Page; current: string; open: Set<string>; toggle: (id: string) => void }) {
  const children = childrenOf(p.id);
  const isOpen = open.has(p.id);
  return (
    <li>
      <div className="flex items-center gap-0.5">
        {children.length > 0 ? <Toggle open={isOpen} label={p.title} onClick={() => toggle(p.id)} /> : <span className="size-6 shrink-0" />}
        <a
          href={`#${p.id}`}
          aria-current={p.id === current ? "page" : undefined}
          className={cn(rowLink, p.id === current && "bg-bg-subtle-pressed font-medium")}
        >
          <FileText aria-hidden className="size-4 shrink-0 text-fg-subtle" />
          <span className="truncate">{p.title}</span>
        </a>
      </div>
      {isOpen && children.length > 0 && (
        <ul className="ms-3 border-border-normal border-s ps-1.5">
          {children.map((child) => (
            <PageNode key={child.id} page={child} current={current} open={open} toggle={toggle} />
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * **Use for** deep knowledge bases where pages nest several levels down and
 * people move between spaces often: engineering wikis, large product docs.
 * Every space is in one tree you open and close like folders, so nothing is
 * more than a few clicks away and the tree remembers where you've been.
 *
 * - **Every space at the top level**, closed except the one you're in.
 * - **A chevron to open a branch, the name to go to the page.** Two targets,
 *   so opening a branch never navigates away by accident.
 * - **The current page marked, and its branch open**, so you can see where
 *   you are.
 * - **Long titles truncate** in the tree; the page itself shows them in full.
 * - On a phone the tree goes and the breadcrumb is the way back up.
 */
export const Explorer: StoryObj = {
  name: "Explorer",
  render: () => {
    const current = page("deploys");
    const [open, setOpen] = useState(() => new Set(["engineering", "deploys"]));
    const toggle = (id: string) =>
      setOpen((was) => {
        const next = new Set(was);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    return (
      <DocsFrame>
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[16rem_minmax(0,1fr)]">
          <nav aria-label="All pages" className="max-md:hidden">
            <ul className="flex flex-col gap-0.5">
              {SPACES.map((space) => {
                const isOpen = open.has(space.id);
                return (
                  <li key={space.id}>
                    <div className="flex items-center gap-0.5">
                      <Toggle open={isOpen} label={space.name} onClick={() => toggle(space.id)} />
                      <a href={`#${space.id}`} className={cn(rowLink, "font-semibold [&_svg]:size-4 [&_svg]:text-fg-subtle")}>
                        <span aria-hidden>{space.icon}</span>
                        {space.name}
                      </a>
                    </div>
                    {isOpen && (
                      <ul className="ms-3 border-border-normal border-s ps-1.5">
                        {pagesIn(space.id)
                          .filter((p) => !p.parent)
                          .map((p) => (
                            <PageNode key={p.id} page={p} current={current.id} open={open} toggle={toggle} />
                          ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <article className="flex min-w-0 max-w-2xl flex-col gap-8">
            <PageHeader page={current} />
            <DeploysBody />
            <ChildPages of={current.id} />
          </article>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Expand Handbook" }));
    await expect(await canvas.findByRole("link", { name: "Time off" })).toBeVisible();
  },
};
