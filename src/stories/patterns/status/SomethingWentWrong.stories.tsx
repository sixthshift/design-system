import { Button } from "@sixthshift/design-system/button";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import type { Meta, StoryObj } from "@storybook/react";
import { TriangleAlert } from "lucide-react";
import { StatusPage } from "./StatusPage";

const meta = {
  title: "Patterns/Errors and status/Something went wrong",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** an unexpected failure: the page couldn't load. Own it, offer
 * a retry, and give support what they'll need.
 *
 * - **"Something went wrong on our side"**, never the raw error message.
 * - **Try again** first: most failures are temporary.
 * - **An error ID to copy**, so a support ticket can find the exact failure.
 */
export const SomethingWentWrong: StoryObj = {
  name: "Something went wrong",
  render: () => (
    <StatusPage
      code="500"
      title="Something went wrong on our side"
      description="It's not you. Try again in a moment; if it keeps happening, contact support with the ID below."
      icon={<TriangleAlert aria-hidden className="size-7" />}
    >
      <div className="flex w-full flex-col items-center gap-4">
        <div className="flex gap-2">
          <Button intent="brand">Try again</Button>
          <Button variant="outline" intent="neutral">
            Contact support
          </Button>
        </div>
        <DataList size="sm" className="w-72 text-start">
          <DataListItem label="Error ID" mono copyable>
            err_7f3a91c2
          </DataListItem>
        </DataList>
      </div>
    </StatusPage>
  ),
};
