import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { Check } from "lucide-react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Pricing/Upgrade prompt",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** someone hits a limit while working, which is the best moment
 * to sell and the easiest to annoy. Two touches, both in context:
 *
 * - **A banner** where the limit bites, saying what they hit and what
 *   unlocks it. Neutral, not alarming: nothing is broken.
 * - **A dialog** when they press the locked action, with just the plan that
 *   fixes it, its price, and one button. Not the whole pricing page.
 * - Always a way to dismiss and carry on.
 */
export const UpgradePrompt: StoryObj = {
  name: "Upgrade prompt",
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <AppFrame current="projects">
        <div className="flex max-w-3xl flex-col gap-6">
          <Heading>Projects</Heading>
          <Message
            intent="brand"
            title="You've used 1 of 1 projects on Hobby."
            actions={
              <Button size="sm" intent="brand" onClick={() => setOpen(true)}>
                See Team
              </Button>
            }
          >
            Team has unlimited projects.
          </Message>
          <Card title="acme-website">
            <Muted>Live · deployed 12 min ago</Muted>
          </Card>
          <Button variant="outline" intent="neutral" className="self-start" onClick={() => setOpen(true)}>
            New project
          </Button>
        </div>
        {open && (
          <Modal onOpenChange={setOpen} closable size="sm" aria-label="Upgrade to Team">
            <Modal.Header>Add more projects with Team</Modal.Header>
            <Modal.Body>
              <div className="flex flex-col gap-4">
                <Muted>$17 per seat per month, billed yearly. Cancel any time.</Muted>
                <ul className="flex flex-col gap-2 text-sm">
                  {["Unlimited projects", "Roles and approvals", "Email support"].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check aria-hidden className="size-4 text-fg-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" intent="neutral" onClick={() => setOpen(false)}>
                Not now
              </Button>
              <Button intent="brand" onClick={() => setOpen(false)}>
                Upgrade to Team
              </Button>
            </Modal.Footer>
          </Modal>
        )}
      </AppFrame>
    );
  },
};
