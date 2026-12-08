import { Button } from "@sixthshift/design-system/button";
import type { Meta, StoryObj } from "@storybook/react";
import { Lock } from "lucide-react";
import { useState } from "react";
import { StatusPage } from "./StatusPage";

const meta = {
  title: "Patterns/Errors and status/No access",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** something that exists but this person can't open. Say who can
 * help, and let them ask from here.
 *
 * - **Name the place** and who controls it, so they know who to ask.
 * - **Request access** as the primary action; it should say when it's sent.
 * - **Switch account**, for the common case of being signed in as the wrong
 *   person.
 */
export const NoAccess: StoryObj = {
  name: "No access",
  render: () => {
    const [requested, setRequested] = useState(false);
    return (
      <StatusPage
        code="403"
        title="You don't have access to billing-api"
        description={
          requested ? "Request sent. Mei Tanaka, the project's owner, will get an email." : "It belongs to the Acme workspace. Its owner can give you access."
        }
        icon={<Lock aria-hidden className="size-7" />}
      >
        <Button intent="brand" disabled={requested} onClick={() => setRequested(true)}>
          {requested ? "Request sent" : "Request access"}
        </Button>
        <Button variant="outline" intent="neutral">
          Switch account
        </Button>
      </StatusPage>
    );
  },
};
