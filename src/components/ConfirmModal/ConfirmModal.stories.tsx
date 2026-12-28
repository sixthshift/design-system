import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Message } from "@sixthshift/design-system/message";
import { Textarea } from "@sixthshift/design-system/textarea";
import type { Meta, StoryObj } from "@storybook/react";
import { type ReactNode, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { ConfirmModal } from "./ConfirmModal";

const meta: Meta<typeof ConfirmModal> = {
  title: "Components/Overlays/Modal/ConfirmModal",
  component: ConfirmModal,
  parameters: { layout: "centered", docs: { subtitle: "Asks before doing something that can't be undone" } },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ConfirmModal>;

/** A stand-in for a request to the server. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo({ trigger, children }: { trigger: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" intent="danger" onClick={() => setOpen(true)}>
        {trigger}
      </Button>
      {open && children(() => setOpen(false))}
    </>
  );
}

/** Delete takes a second here: the button shows a spinner, nothing else responds, then the dialog closes. */
export const Default: Story = {
  render: () => (
    <Demo trigger="Delete project">
      {(close) => (
        <ConfirmModal
          title="Delete acme-website?"
          description="This removes the project and its 47 deploys. This can't be undone."
          confirmLabel="Delete project"
          onConfirm={() => wait(1000)}
          onClose={close}
        />
      )}
    </Demo>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Delete project" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete acme-website?" });
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus());
  },
};

/** Mid-action: this one never finishes, so you can look at it. Reload to leave. */
export const Running: Story = {
  render: () => (
    <Demo trigger="Delete project">
      {(close) => (
        <ConfirmModal
          title="Delete acme-website?"
          description="This removes the project and its 47 deploys. This can't be undone."
          confirmLabel="Delete project"
          onConfirm={() => new Promise(() => {})}
          onClose={close}
        />
      )}
    </Demo>
  ),
};

/** The action fails: say so, return `false`, and the dialog stays open to try again. */
export const Failure: Story = {
  render: () => {
    const [failed, setFailed] = useState(false);
    return (
      <Demo trigger="Delete project">
        {(close) => (
          <ConfirmModal
            title="Delete acme-website?"
            description="This removes the project and its 47 deploys. This can't be undone."
            confirmLabel="Delete project"
            onConfirm={async () => {
              setFailed(false);
              await wait(600);
              setFailed(true);
              return false;
            }}
            onClose={() => {
              setFailed(false);
              close();
            }}
          >
            {failed && <Message intent="danger">Couldn't delete the project. Try again.</Message>}
          </ConfirmModal>
        )}
      </Demo>
    );
  },
};

/** `children` holds anything the decision needs. `cancelLabel` helps when the action itself is a cancellation. */
export const WithField: Story = {
  render: () => (
    <Demo trigger="Cancel order">
      {(close) => (
        <ConfirmModal
          title="Cancel order 1042?"
          description="The customer gets an email, and their pickup slot is released."
          confirmLabel="Cancel order"
          cancelLabel="Keep order"
          onConfirm={() => wait(600)}
          onClose={close}
        >
          <FormField label="Reason" description="Included in the email.">
            <Textarea rows={3} />
          </FormField>
        </ConfirmModal>
      )}
    </Demo>
  ),
};
