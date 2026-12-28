import { ActionBar } from "@sixthshift/design-system/action-bar";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { FormField } from "@sixthshift/design-system/form-field";
import { Modal } from "@sixthshift/design-system/modal";
import { Separator } from "@sixthshift/design-system/separator";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SettingsHeader, SettingsPage, useSavedStatus } from "./shared";

const meta = {
  title: "Patterns/Settings/Save models",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/** Instant: each change stands alone, so it takes effect at once. */
function InstantSave() {
  const saved = useSavedStatus();
  return (
    <Card title="Saves instantly" headerAction={saved.status}>
      <div className="flex flex-col gap-4">
        <FormField orientation="horizontal" label="Email summary" description="For on/off settings that each stand alone.">
          <Switch defaultChecked onCheckedChange={saved.flash} />
        </FormField>
        <Separator />
        <FormField orientation="horizontal" label="Deploy failures" description="No Save button: the switch is the action.">
          <Switch onCheckedChange={saved.flash} />
        </FormField>
      </div>
    </Card>
  );
}

const SAVED = { name: "acme-website", domain: "acme.example" };

/** A save bar: several fields that belong together, saved or discarded as one. */
function SaveBarSection() {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState(SAVED);
  const dirty = draft.name !== saved.name || draft.domain !== saved.domain;
  return (
    <Card title="Save bar">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(draft);
        }}
      >
        <FormField orientation="horizontal" label="Project name" description="Edit either field: the bar appears.">
          <TextInput className="w-56" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </FormField>
        <Separator />
        <FormField orientation="horizontal" label="Domain" description="Both are saved together, or not at all.">
          <TextInput className="w-56" value={draft.domain} onChange={(e) => setDraft({ ...draft, domain: e.target.value })} />
        </FormField>
        <ActionBar variant="floating" role="status" className={dirty ? "animate-slide-up-in" : "hidden"} message={dirty && "You have unsaved changes"}>
          {dirty && (
            <>
              <Button type="button" variant="ghost" intent="neutral" onClick={() => setDraft(saved)}>
                Discard
              </Button>
              <Button type="submit" intent="brand">
                Save
              </Button>
            </>
          )}
        </ActionBar>
      </form>
    </Card>
  );
}

/** A dialog: a value that is shown more than edited, or needs a confirm step. */
function DialogEdit() {
  const [email, setEmail] = useState("mei@acme.example");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(email);
  return (
    <Card title="Edit in a dialog">
      <DataList dividers>
        <DataListItem
          label="Email"
          action={
            <Button
              inline
              intent="brand"
              onClick={() => {
                setDraft(email);
                setEditing(true);
              }}
            >
              Change
            </Button>
          }
        >
          {email}
        </DataListItem>
        <DataListItem label="Plan">Team, billed yearly</DataListItem>
      </DataList>
      {editing && (
        <Modal onOpenChange={setEditing} closable size="sm" aria-label="Change email">
          <Modal.Header>Change email</Modal.Header>
          <Modal.Body>
            <FormField label="New email" description="We'll send a link to confirm it.">
              <TextInput type="email" value={draft} onChange={(e) => setDraft(e.target.value)} />
            </FormField>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" intent="neutral" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button
              intent="brand"
              onClick={() => {
                setEmail(draft);
                setEditing(false);
              }}
            >
              Send link
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </Card>
  );
}

/**
 * Three ways a setting can be saved. Pick per section, not per page: a page
 * can mix them, and most do.
 *
 * | Model | Use for | Feedback |
 * | --- | --- | --- |
 * | **Instant** | On/off switches, the theme, anything that stands alone | A quiet "Saved" by the section |
 * | **Save bar** | Several fields that only make sense together | The bar appears on the first edit; Save or Discard |
 * | **Dialog** | A value shown more than edited, or one that needs confirming (an email, a password) | The dialog closes and the new value shows |
 *
 * Prefer undo to "are you sure?" where the change can be reversed.
 */
export const SaveModels: StoryObj = {
  name: "Save models",
  render: () => (
    <SettingsPage>
      <SettingsHeader title="Save models" description="The same kind of settings, saved three ways." />
      <InstantSave />
      <SaveBarSection />
      <DialogEdit />
    </SettingsPage>
  ),
};
