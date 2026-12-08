import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Markdown } from "@sixthshift/design-system/markdown";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { Select } from "@sixthshift/design-system/select";
import { Textarea } from "@sixthshift/design-system/textarea";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DocsFrame } from "./DocsFrame";
import { pagesIn, SPACES } from "./fixtures";

const meta = {
  title: "Patterns/Knowledge base/Edit a page",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const SOURCE = `# Roll back a deploy

Put the previous deploy back live without rebuilding. Use this when a deploy is **already live** and something is wrong.

## Steps

1. Open the project and go to Deploys.
2. Find the last good deploy and choose Promote.
3. Confirm. Traffic moves within a minute.

## Afterwards

Tell #platform what happened, and open an incident if customers noticed.`;

/**
 * **Use for** writing and changing pages. On a wiki, anyone who reads a page
 * can fix it, so editing should feel like the page, not like a form.
 *
 * - **A bar that says this is a draft, and when it was saved**, with Cancel
 *   and Publish. Nothing anyone else reads changes until Publish.
 * - **Write and Preview**, a toggle above the text: Markdown here, since the
 *   library has no rich-text editor. A product with one puts it in the same
 *   place.
 * - **Where the page lives** (its space and parent) beside the text, set
 *   once and rarely changed.
 * - **Publishing says who heard about it**: the people watching the page.
 */
export const EditPage: StoryObj = {
  name: "Edit a page",
  render: () => {
    const [mode, setMode] = useState("write");
    const [text, setText] = useState(SOURCE);
    const [space, setSpace] = useState("engineering");
    const [parent, setParent] = useState("deploys");
    const [published, setPublished] = useState(false);
    return (
      <DocsFrame>
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-normal bg-bg-surface px-4 py-3">
            <span className="flex flex-wrap items-center gap-2">
              <Badge intent={published ? "success" : "neutral"} variant="soft">
                {published ? "Published" : "Draft"}
              </Badge>
              <Muted as="span">{published ? "Live for everyone" : "Saved 2 min ago"}</Muted>
            </span>
            <span className="flex gap-2">
              <Button variant="ghost" intent="neutral">
                Cancel
              </Button>
              <Button intent="brand" onClick={() => setPublished(true)} disabled={published}>
                Publish
              </Button>
            </span>
          </div>
          {published && <Message intent="success" title="Published. The 12 people watching Roll back a deploy were told." />}

          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_15rem]">
            <div className="flex min-w-0 flex-col gap-3">
              <ToggleGroup
                type="single"
                aria-label="Editor mode"
                size="sm"
                className="self-start"
                value={mode}
                onValueChange={(value) => value && setMode(value)}
                options={[
                  { value: "write", label: "Write" },
                  { value: "preview", label: "Preview" },
                ]}
              />
              {mode === "write" ? (
                <Textarea aria-label="Page content, in Markdown" className="font-mono" rows={18} value={text} onChange={(e) => setText(e.target.value)} />
              ) : (
                <Card>
                  {/* Markdown is built for short chat replies and leaves no room above a heading; a page needs it. */}
                  <Markdown className="[&>h3+*]:mt-2 [&>h4]:mt-5">{text}</Markdown>
                </Card>
              )}
            </div>
            <Card title="Location" className="self-start">
              <div className="flex flex-col gap-4">
                <FormField label="Space">
                  <Select
                    value={space}
                    onValueChange={(value) => {
                      setSpace(value);
                      setParent("none");
                    }}
                    options={SPACES.map((s) => ({ value: s.id, label: s.name }))}
                  />
                </FormField>
                <FormField label="Under">
                  <Select
                    value={parent}
                    onValueChange={setParent}
                    options={[
                      { value: "none", label: "Top of the space" },
                      ...pagesIn(space)
                        .filter((p) => !p.parent)
                        .map((p) => ({ value: p.id, label: p.title })),
                    ]}
                  />
                </FormField>
              </div>
            </Card>
          </div>
        </div>
      </DocsFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Preview" }));
    await expect(await canvas.findByRole("heading", { name: "Steps" })).toBeVisible();
  },
};
