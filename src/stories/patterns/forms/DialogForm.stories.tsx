import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Forms/Form in a dialog",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** a quick create or edit of two or three fields, where leaving
 * the page would lose the user's place: a new environment variable, a tag,
 * a webhook.
 *
 * - **Two or three fields at most.** More, and it wants its own page.
 * - **Focus starts in the first field**, and Enter submits.
 * - **The new thing appears where they were**, so they see it worked.
 */
export const DialogForm: StoryObj = {
  name: "Form in a dialog",
  render: () => {
    const [open, setOpen] = useState(false);
    const [vars, setVars] = useState([{ key: "API_URL", value: "https://api.acme.example" }]);
    const [draft, setDraft] = useState({ key: "", value: "" });
    return (
      <AppFrame current="projects">
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Heading>Environment variables</Heading>
              <Muted>Available to every build of acme-website.</Muted>
            </div>
            <Button intent="brand" onClick={() => setOpen(true)}>
              <Plus />
              Add variable
            </Button>
          </div>
          <Card>
            <ul className="flex flex-col">
              {vars.map((v) => (
                <li key={v.key} className="flex justify-between gap-4 border-border-subtle border-b py-3 font-mono text-sm last:border-b-0">
                  <span>{v.key}</span>
                  <span className="truncate text-fg-subtle">{v.value}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        {open && (
          <Modal onOpenChange={setOpen} closable size="sm" aria-label="Add variable">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!draft.key) return;
                setVars([...vars, draft]);
                setDraft({ key: "", value: "" });
                setOpen(false);
              }}
            >
              <Modal.Header>Add variable</Modal.Header>
              <Modal.Body>
                <div className="flex flex-col gap-4">
                  <FormField label="Name">
                    <TextInput autoFocus className="font-mono" value={draft.key} onChange={(e) => setDraft({ ...draft, key: e.target.value.toUpperCase() })} />
                  </FormField>
                  <FormField label="Value">
                    <TextInput className="font-mono" value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} />
                  </FormField>
                </div>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="ghost" intent="neutral" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" intent="brand">
                  Add
                </Button>
              </Modal.Footer>
            </form>
          </Modal>
        )}
      </AppFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add variable" }));
    const dialog = await screen.findByRole("dialog", { name: "Add variable" });
    await userEvent.type(within(dialog).getByLabelText("Name"), "region");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add" }));
    await expect(await canvas.findByText("REGION")).toBeInTheDocument();
  },
};
