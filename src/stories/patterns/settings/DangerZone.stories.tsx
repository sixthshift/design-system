import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { Separator } from "@sixthshift/design-system/separator";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { SettingsHeader, SettingsPage } from "./shared";

const meta = {
  title: "Patterns/Settings/Danger zone",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const PROJECT = "acme-website";

/**
 * **Use for** actions that can't be undone, or hurt other people: deleting a
 * project, transferring it, removing a member.
 *
 * - Last on the page, in their own card with a danger outline, away from
 *   everyday settings so nobody reaches them by habit.
 * - Each row says what happens, in plain words, before the button.
 * - The button is outlined, not filled: the page shouldn't shout before
 *   anyone has asked for anything.
 * - The confirm step asks the person to type the name, so the action is
 *   deliberate. Keep it for what's truly permanent; anything reversible
 *   should offer undo instead.
 */
export const DangerZone: StoryObj = {
  name: "Danger zone",
  render: () => {
    const [confirming, setConfirming] = useState(false);
    const [typed, setTyped] = useState("");
    const [deleted, setDeleted] = useState(false);
    return (
      <SettingsPage>
        <SettingsHeader title="Project settings" description={PROJECT} />
        <Card title="Danger zone" className="border-border-danger">
          <div className="flex flex-col gap-4">
            <FormField orientation="horizontal" label="Transfer project" description="Move it to another workspace. Its URL stays the same.">
              <Button variant="outline" intent="neutral" size="sm">
                Transfer
              </Button>
            </FormField>
            <Separator />
            <FormField orientation="horizontal" label="Delete project" description="Removes every deploy, domain and log. This can't be undone.">
              <Button
                variant="outline"
                intent="danger"
                size="sm"
                onClick={() => {
                  setTyped("");
                  setConfirming(true);
                }}
              >
                Delete project
              </Button>
            </FormField>
          </div>
        </Card>
        {deleted && <Muted role="status">{PROJECT} was deleted.</Muted>}
        {confirming && (
          <Modal onOpenChange={setConfirming} closable size="sm" aria-label="Delete project">
            <Modal.Header>Delete {PROJECT}?</Modal.Header>
            <Modal.Body>
              <FormField label={`Type ${PROJECT} to confirm`} description="Every deploy, domain and log goes with it.">
                <TextInput value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
              </FormField>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" intent="neutral" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button
                intent="danger"
                disabled={typed !== PROJECT}
                onClick={() => {
                  setConfirming(false);
                  setDeleted(true);
                }}
              >
                Delete project
              </Button>
            </Modal.Footer>
          </Modal>
        )}
      </SettingsPage>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete project" });
    const confirm = within(dialog).getByRole("button", { name: "Delete project" });
    await expect(confirm).toBeDisabled();
    // The modal moves focus inside itself just after it opens. Typing before
    // that lands loses every key pressed after the move.
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await userEvent.type(within(dialog).getByRole("textbox"), PROJECT);
    await expect(confirm).toBeEnabled();
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
  },
};
