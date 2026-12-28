import { ActionBar } from "@sixthshift/design-system/action-bar";
import { Button } from "@sixthshift/design-system/button";
import { DatePicker } from "@sixthshift/design-system/date-picker";
import { FileDropzone } from "@sixthshift/design-system/file-dropzone";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Separator } from "@sixthshift/design-system/separator";
import { Switch } from "@sixthshift/design-system/switch";
import { TagInput } from "@sixthshift/design-system/tag-input";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import { TimePicker } from "@sixthshift/design-system/time-picker";
import type { Meta, StoryObj } from "@storybook/react";
import { type ReactNode, useState } from "react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Forms/Long form",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/** One section: what it's about on the left, its fields on the right. Stacks on phones. */
function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <div className="flex flex-col gap-1">
        <SectionTitle>{title}</SectionTitle>
        <Muted>{description}</Muted>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}

/**
 * **Use for** editing something with many fields: a release, a product, a
 * profile. Grouped into sections, each with a title and a line on what it
 * covers, so people can find the part they came to change.
 *
 * - **Sections, not tabs**: everything on one page, so nothing hides and the
 *   browser's find works.
 * - **The section's description sits beside its fields** on wide screens,
 *   above them on phones.
 * - **A save bar** appears on the first edit and stays in view however far
 *   down they are; there's no Save button to scroll back to.
 */
export const LongForm: StoryObj = {
  name: "Long form",
  render: () => {
    const [dirty, setDirty] = useState(false);
    const [labels, setLabels] = useState(["web", "q4"]);
    const touch = () => setDirty(true);
    return (
      <AppFrame current="deploys">
        <form
          className="flex max-w-4xl flex-col gap-8"
          onChange={touch}
          onSubmit={(event) => {
            event.preventDefault();
            setDirty(false);
          }}
        >
          <div className="flex flex-col gap-1">
            <Heading>Edit release</Heading>
            <Muted>v2.4 · draft</Muted>
          </div>
          <Section title="Details" description="What's shipping, for the changelog and the team.">
            <FormField label="Release name">
              <TextInput defaultValue="Faster checkout" />
            </FormField>
            <FormField label="Notes" description="Markdown is fine. The first line is the summary.">
              <Textarea rows={4} defaultValue={"Checkout now loads in half the time.\n\n- Totals round once\n- Card fields autofill"} />
            </FormField>
            <FormField label="Labels" description="Press Enter after each one.">
              <TagInput
                value={labels}
                onValueChange={(next) => {
                  setLabels(next);
                  touch();
                }}
              />
            </FormField>
          </Section>
          <Separator />
          <Section title="Schedule" description="When it goes live. Leave empty to ship by hand.">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Date">
                <DatePicker onValueChange={touch} />
              </FormField>
              <FormField label="Time">
                <TimePicker onValueChange={touch} />
              </FormField>
            </div>
            <FormField orientation="horizontal" label="Notify the team" description="Post in #releases when it ships.">
              <Switch defaultChecked onCheckedChange={touch} />
            </FormField>
          </Section>
          <Separator />
          <Section title="Attachments" description="Screenshots or a recording for reviewers.">
            <FileDropzone label="Drop images or a video" hint="PNG, JPG or MP4, up to 50 MB" onFilesAccepted={touch} />
          </Section>
          <ActionBar variant="floating" role="status" className={dirty ? "animate-slide-up-in" : "hidden"} message={dirty && "You have unsaved changes"}>
            {dirty && (
              <>
                <Button type="button" variant="ghost" intent="neutral" onClick={() => setDirty(false)}>
                  Discard
                </Button>
                <Button type="submit" intent="brand">
                  Save
                </Button>
              </>
            )}
          </ActionBar>
        </form>
      </AppFrame>
    );
  },
};
