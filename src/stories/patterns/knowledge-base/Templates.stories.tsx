import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { RadioButton } from "@sixthshift/design-system/radio-button";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";

const meta = {
  title: "Patterns/Knowledge base/Templates",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const TEMPLATES = [
  { id: "blank", name: "Blank page", description: "Start from nothing.", outline: [] },
  { id: "how-to", name: "How-to", description: "Steps to get one thing done.", outline: ["Before you start", "Steps", "If it goes wrong"] },
  { id: "runbook", name: "Runbook", description: "What to do when an alert fires.", outline: ["What this alert means", "Check first", "Fix", "Escalate to"] },
  {
    id: "rfc",
    name: "Proposal (RFC)",
    description: "A change, argued for, before it's built.",
    outline: ["Problem", "Proposal", "Alternatives", "Open questions"],
  },
  { id: "decision", name: "Decision record", description: "What was decided, and why.", outline: ["Context", "Decision", "Consequences"] },
  { id: "meeting", name: "Meeting notes", description: "Who came, what was said, who does what.", outline: ["Attendees", "Notes", "Actions"] },
];

/**
 * **Use for** starting a page. A template gives a new page the headings its
 * kind of page always needs, so runbooks look like runbooks and nobody
 * forgets the "Alternatives" section of a proposal.
 *
 * - **Each template named for the page it makes**, with one line on when to
 *   use it, as a choice of one.
 * - **Its headings shown before you choose**, so the choice is concrete.
 * - **Blank first**, for people who know what they're writing.
 * - **The title on the same screen**: a page is born with a name.
 */
export const Templates: StoryObj = {
  name: "Templates",
  render: () => {
    const [chosen, setChosen] = useState("how-to");
    const [title, setTitle] = useState("");
    const template = TEMPLATES.find((t) => t.id === chosen);
    return (
      <DocsFrame>
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <div className="flex flex-col gap-1">
            <Heading as="h1" className="text-3xl">
              New page in Engineering
            </Heading>
            <Muted>Pick what kind of page it is. You can change everything afterwards.</Muted>
          </div>
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="sr-only">Template</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {TEMPLATES.map((t) => (
                  <div
                    key={t.id}
                    className="group flex flex-col gap-1 rounded-lg border border-border-normal bg-bg-surface p-4 has-[:checked]:bg-bg-subtle-pressed"
                  >
                    <RadioButton name="template" value={t.id} checked={chosen === t.id} onCheckedChange={() => setChosen(t.id)} label={t.name} />
                    <span className="ps-6 text-fg-subtle text-xs group-has-[:checked]:text-fg-normal">{t.description}</span>
                  </div>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-4 self-start">
              <Card title="Starts with">
                {template && template.outline.length > 0 ? (
                  <ol className="flex list-decimal flex-col gap-1 ps-5 text-sm">
                    {template.outline.map((heading) => (
                      <li key={heading}>{heading}</li>
                    ))}
                  </ol>
                ) : (
                  <Muted>An empty page.</Muted>
                )}
              </Card>
              <FormField label="Title">
                <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name the page" />
              </FormField>
              <Button intent="brand" disabled={!title.trim()}>
                Create page
              </Button>
            </div>
          </div>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Runbook" }));
    await expect(await canvas.findByText("What this alert means")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Title" }), "Queue backlog alert");
    await expect(canvas.getByRole("button", { name: "Create page" })).toBeEnabled();
  },
};
