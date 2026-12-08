import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { page, spaceOf } from "./fixtures";
import { ChildPages, DEPLOYS_SECTIONS, DeploysBody, OnThisPage, PageHeader, PageTree } from "./parts";

const meta = {
  title: "Patterns/Knowledge base/Three columns",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** long reference pages people jump around in: runbooks, specs,
 * how-tos. The page sits between its place in the space and its own
 * headings, so both are always one click away.
 *
 * - **The space's page tree on the left**, the current page marked and its
 *   children indented under it, so the shape of the space is always visible.
 * - **A breadcrumb above the title**, through the parent pages: the way
 *   back up on a phone, where both side columns are gone.
 * - **Who edited it last, and when**, beside Edit and History.
 * - **"On this page" on the right**, staying in view as you scroll.
 * - **A callout only for what would go wrong**, not for emphasis.
 * - **Child pages at the end**, where reading stops.
 */
export const ThreeColumns: StoryObj = {
  name: "Three columns",
  render: () => {
    const current = page("deploys");
    return (
      <DocsFrame>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[14rem_minmax(0,1fr)_10rem]">
          <aside className="max-lg:hidden">
            <PageTree space={spaceOf(current)} current={current.id} />
          </aside>
          <article className="flex min-w-0 max-w-2xl flex-col gap-8">
            <PageHeader page={current} />
            <DeploysBody />
            <ChildPages of={current.id} />
          </article>
          <div className="max-lg:hidden">
            <div className="sticky top-6">
              <OnThisPage sections={DEPLOYS_SECTIONS} />
            </div>
          </div>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Copy link" }));
    await expect(await canvas.findByRole("button", { name: "Link copied" })).toBeVisible();
  },
};
