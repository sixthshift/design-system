import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataTable } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { Plus, Users } from "lucide-react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/List and detail/Empty list",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** a list with nothing in it yet, as opposed to filters that
 * found nothing (the Table page shows that one). The two need different
 * words: "No members yet" invites adding one; "No members match" invites
 * changing the filters.
 *
 * - Keep the table's frame and headings, so people learn the shape.
 * - Say what goes here and give the one action that fills it.
 */
export const EmptyList: StoryObj = {
  name: "Empty list",
  render: () => (
    <AppFrame current="team">
      <div className="flex max-w-5xl flex-col gap-6">
        <Heading>Team</Heading>
        <Card>
          <DataTable
            columns={[
              { id: "name", header: "Name", cell: () => null },
              { id: "role", header: "Role", cell: () => null },
              { id: "joined", header: "Joined", cell: () => null },
            ]}
            rows={[]}
            getRowId={() => ""}
            caption="Members"
            empty={
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <Users aria-hidden className="size-8 text-fg-subtle" />
                <div className="flex flex-col gap-1">
                  <span className="font-medium">No members yet</span>
                  <Muted>Invite people to review previews and approve deploys.</Muted>
                </div>
                <Button intent="brand">
                  <Plus />
                  Invite people
                </Button>
              </div>
            }
          />
        </Card>
      </div>
    </AppFrame>
  ),
};
