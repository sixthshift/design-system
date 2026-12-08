import { FormField } from "@sixthshift/design-system/form-field";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { SaveBar } from "./SaveBar";

const meta: Meta<typeof SaveBar> = {
  title: "Components/Forms/SaveBar",
  component: SaveBar,
  parameters: { layout: "padded", docs: { subtitle: "Appears when a form has unsaved changes, with Save and Discard" } },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SaveBar>;

const SAVED = { name: "acme-website", domain: "acme.example" };

/** Edit a field and the bar appears; Discard puts the saved values back, Save keeps them. */
export const Default: Story = {
  render: () => {
    const [saved, setSaved] = useState(SAVED);
    const [draft, setDraft] = useState(SAVED);
    const [saving, setSaving] = useState(false);
    const dirty = draft.name !== saved.name || draft.domain !== saved.domain;
    return (
      <form className="flex w-96 flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <FormField label="Project name">
          <TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </FormField>
        <FormField label="Domain">
          <TextInput value={draft.domain} onChange={(e) => setDraft({ ...draft, domain: e.target.value })} />
        </FormField>
        <SaveBar
          open={dirty}
          saving={saving}
          onDiscard={() => setDraft(saved)}
          onSave={() => {
            setSaving(true);
            setTimeout(() => {
              setSaved(draft);
              setSaving(false);
            }, 400);
          }}
        />
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Save" })).toBeNull();
    await userEvent.type(canvas.getByLabelText("Project name"), "-v2");
    await expect(canvas.getByText("You have unsaved changes")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Discard" }));
    await expect(canvas.getByLabelText("Project name")).toHaveValue("acme-website");
    await expect(canvas.queryByRole("button", { name: "Save" })).toBeNull();
  },
};

/** Shown, and mid-save. */
export const States: Story = {
  render: () => (
    <div className="flex w-[28rem] flex-col gap-4">
      <SaveBar open onSave={() => {}} onDiscard={() => {}} />
      <SaveBar open saving onSave={() => {}} onDiscard={() => {}} message="Saving your changes…" />
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("save-bar");
