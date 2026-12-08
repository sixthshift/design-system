import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Heading } from "@sixthshift/design-system/heading";
import { Lead } from "@sixthshift/design-system/lead";
import { Sheet } from "@sixthshift/design-system/sheet";
import type { Meta, StoryObj } from "@storybook/react";
import { ListTree, Pencil } from "lucide-react";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { page, spaceOf } from "./fixtures";
import { CopyLink, EditedBy, PageTree } from "./parts";

const meta = {
  title: "Patterns/Knowledge base/Single column",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const SECTIONS = [
  { id: "allowance", title: "How much you get" },
  { id: "booking", title: "Booking it" },
  { id: "sick", title: "When you're sick" },
];

/**
 * **Use for** pages read start to finish rather than searched within:
 * handbook pages, decision records, announcements, essays. One narrow column
 * keeps lines a comfortable length, and nothing competes with the text.
 *
 * - **The page tree behind a Pages button**, opening in a sheet, the same on
 *   every screen size.
 * - **Contents at the top**, as a short list, rather than in a side column.
 *   They're how people decide whether to read on.
 * - **Title, who edited it and when, then the actions**, all above the
 *   first line of text.
 */
export const SingleColumn: StoryObj = {
  name: "Single column",
  render: () => {
    const current = page("time-off");
    const space = spaceOf(current);
    const [treeOpen, setTreeOpen] = useState(false);
    return (
      <DocsFrame>
        <article className="mx-auto flex max-w-prose flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Button variant="ghost" intent="neutral" size="sm" className="self-start" onClick={() => setTreeOpen(true)}>
              <ListTree aria-hidden />
              {space.name} pages
            </Button>
            <Heading as="h1">{current.title}</Heading>
            <Lead>{current.summary}</Lead>
            <div className="flex flex-wrap items-center justify-between gap-3 border-border-normal border-y py-3">
              <EditedBy page={current} />
              <span className="flex gap-1">
                <CopyLink />
                <Button size="sm" variant="ghost" intent="neutral">
                  <Pencil aria-hidden />
                  Edit
                </Button>
              </span>
            </div>
          </div>

          <nav aria-labelledby="contents" className="flex flex-col gap-2">
            <span id="contents" className="font-medium text-sm">
              Contents
            </span>
            <ol className="flex list-decimal flex-col gap-1 ps-5 text-sm">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <Button asChild inline intent="brand">
                    <a href={`#${s.id}`}>{s.title}</a>
                  </Button>
                </li>
              ))}
            </ol>
          </nav>

          <section aria-labelledby="allowance" className="flex flex-col gap-3">
            <Heading as="h2" id="allowance" className="text-xl">
              How much you get
            </Heading>
            <Body className="text-base leading-relaxed">
              Everyone gets 25 days a year, plus the public holidays where you live. Your allowance starts again on your work anniversary, not in January, and
              up to five unused days carry over.
            </Body>
          </section>
          <section aria-labelledby="booking" className="flex flex-col gap-3">
            <Heading as="h2" id="booking" className="text-xl">
              Booking it
            </Heading>
            <Body className="text-base leading-relaxed">
              Add it to the team calendar and tell your manager. For anything longer than a week, give the team a month's notice so work can be shared out. You
              don't need to say why.
            </Body>
          </section>
          <section aria-labelledby="sick" className="flex flex-col gap-3">
            <Heading as="h2" id="sick" className="text-xl">
              When you're sick
            </Heading>
            <Body className="text-base leading-relaxed">
              Sick days don't come out of your allowance. Message your manager in the morning and rest. For more than three days in a row we'll ask for a note
              from a doctor.
            </Body>
          </section>
        </article>

        {treeOpen && (
          <Sheet open onOpenChange={setTreeOpen} side="left" size="sm" closable>
            <Sheet.Header>{space.name}</Sheet.Header>
            <Sheet.Body>
              <PageTree space={space} current={current.id} />
            </Sheet.Body>
          </Sheet>
        )}
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Handbook pages" }));
    await expect(await screen.findByRole("link", { name: "Expenses" })).toBeVisible();
  },
};
