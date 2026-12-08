import { Button } from "@sixthshift/design-system/button";
import type { Meta, StoryObj } from "@storybook/react";
import { Wrench } from "lucide-react";
import { StatusPage } from "./StatusPage";

const meta = {
  title: "Patterns/Errors and status/Maintenance",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** planned downtime. People plan around it, so give the time it
 * ends in their own timezone, and where to watch for updates.
 */
export const Maintenance: StoryObj = {
  name: "Maintenance",
  render: () => (
    <StatusPage
      title="We're upgrading the database"
      description="Acme Cloud will be back by 3:00 pm your time (about 20 minutes). Your sites stay live; only the dashboard is paused."
      icon={<Wrench aria-hidden className="size-7" />}
    >
      <Button variant="outline" intent="neutral">
        Status page
      </Button>
    </StatusPage>
  ),
};
