import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Errors and status/Offline",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** a problem with the connection rather than the page: offline,
 * or a request that failed while the page itself is fine. Keep the page,
 * and say so in a banner, rather than replacing everything with an error.
 *
 * - **A banner at the top of the content**, not a full-page error: what's
 *   already shown is still true.
 * - **Say what still works** and what will happen when they're back online.
 */
export const Offline: StoryObj = {
  name: "Offline",
  render: () => (
    <AppFrame current="projects">
      <div className="flex max-w-3xl flex-col gap-6">
        <Message
          intent="warning"
          title="You're offline."
          actions={
            <Button size="sm" variant="outline" intent="neutral">
              Retry
            </Button>
          }
        >
          You can keep reading. Changes will save when you reconnect.
        </Message>
        <Heading>acme-website</Heading>
        <Card title="Latest deploy">
          <Muted>main · 9f3c2a1 · 12 min ago</Muted>
        </Card>
      </div>
    </AppFrame>
  ),
};
