import { Button } from "@sixthshift/design-system/button";
import type { Meta, StoryObj } from "@storybook/react";
import { Compass } from "lucide-react";
import { StatusPage } from "./StatusPage";

const meta = {
  title: "Patterns/Errors and status/Not found",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** a page that doesn't exist, or a record that's gone. Not an
 * error the user made, so no blame; just a way back.
 *
 * - **Plain words** ("We can't find that page"), with the code small for
 *   the people who look for it.
 * - **Two ways out**: home, and back where they came from.
 */
export const NotFound: StoryObj = {
  name: "Not found",
  render: () => (
    <StatusPage
      code="404"
      title="We can't find that page"
      description="It may have moved, or the link may be wrong."
      icon={<Compass aria-hidden className="size-7" />}
    >
      <Button intent="brand">Go home</Button>
      <Button variant="outline" intent="neutral">
        Go back
      </Button>
    </StatusPage>
  ),
};
