import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { Select } from "@sixthshift/design-system/select";
import { TagInput } from "@sixthshift/design-system/tag-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Team and permissions/Invite",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const ROLE_NOTES: Record<string, string> = {
  admin: "Can manage members, billing and every project.",
  developer: "Can deploy and change project settings.",
  viewer: "Can see projects and previews, and comment.",
};

/**
 * **Use for** adding people, from the Team page. A dialog, because it's
 * short and people come back to the list after.
 *
 * - **Several emails at once**, as tags, pasted or typed.
 * - **One role for the batch**, with a line on what it allows, so nobody
 *   has to look it up.
 * - **The button counts** what it will send ("Send 3 invites").
 */
export const Invite: StoryObj = {
  name: "Invite",
  render: () => {
    const [emails, setEmails] = useState(["lee@acme.example", "kai@acme.example"]);
    const [role, setRole] = useState("developer");
    return (
      <AppFrame current="team">
        <Muted>The Team page is behind this dialog.</Muted>
        <Modal closable size="sm" aria-label="Invite people">
          <Modal.Header>Invite people</Modal.Header>
          <Modal.Body>
            <div className="flex flex-col gap-4">
              <FormField label="Email addresses" description="Press Enter after each one, or paste a list.">
                <TagInput value={emails} onValueChange={setEmails} placeholder="name@company.com" />
              </FormField>
              <FormField label="Role" description={ROLE_NOTES[role]}>
                <Select
                  value={role}
                  onValueChange={setRole}
                  options={[
                    { value: "admin", label: "Admin" },
                    { value: "developer", label: "Developer" },
                    { value: "viewer", label: "Viewer" },
                  ]}
                />
              </FormField>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" intent="neutral">
              Cancel
            </Button>
            <Button intent="brand" disabled={emails.length === 0}>
              {emails.length === 1 ? "Send invite" : `Send ${emails.length} invites`}
            </Button>
          </Modal.Footer>
        </Modal>
      </AppFrame>
    );
  },
};
