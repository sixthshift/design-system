import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Sheet } from "@sixthshift/design-system/sheet";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { AppFrame } from "../AppFrame";
import { PROJECTS, type Project, STATUS_INTENT } from "./fixtures";

const meta = {
  title: "Patterns/List and detail/Detail in a sheet",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const columns: DataTableColumn<Project>[] = [
  { id: "name", header: "Project", cell: (row) => <span className="font-medium">{row.name}</span> },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <Badge intent={STATUS_INTENT[row.status]} variant="soft" className="capitalize">
        {row.status}
      </Badge>
    ),
  },
  { id: "owner", header: "Owner", cell: (row) => row.owner },
  { id: "updated", header: "Last deploy", cell: (row) => row.updatedLabel, align: "end" },
];

/**
 * **Use when** a record is small enough to read in a panel, and people want
 * to keep their place in the list: checking a few items, not working in
 * one. The list stays visible behind a Sheet.
 *
 * - **Click a row** to open it. The sheet holds the facts and one or two
 *   actions; anything bigger links to the full Detail page.
 * - Escape or the close button returns to the list, where they were.
 * - On a phone the sheet covers the screen, which is fine: it's one record.
 */
export const DetailSheet: StoryObj = {
  name: "Detail in a sheet",
  render: () => {
    const [open, setOpen] = useState<Project | null>(null);
    return (
      <AppFrame current="projects">
        <div className="flex max-w-6xl flex-col gap-6">
          <Heading>Projects</Heading>
          <Card>
            <DataTable columns={columns} rows={PROJECTS.slice(0, 8)} getRowId={(row) => row.id} caption="Projects" onRowClick={setOpen} />
          </Card>
        </div>
        <Sheet open={open !== null} onOpenChange={(next) => !next && setOpen(null)} closable size="sm">
          <Sheet.Header>{open?.name}</Sheet.Header>
          <Sheet.Body>
            {open && (
              <div className="flex flex-col gap-6">
                <Badge intent={STATUS_INTENT[open.status]} variant="soft" className="self-start capitalize">
                  {open.status}
                </Badge>
                <DataList orientation="vertical" dividers>
                  <DataListItem label="Owner">
                    <span className="inline-flex items-center gap-2">
                      <Avatar name={open.owner} size="sm" aria-hidden />
                      {open.owner}
                    </span>
                  </DataListItem>
                  <DataListItem label="Region">{open.region}</DataListItem>
                  <DataListItem label="Last deploy">{open.updatedLabel}</DataListItem>
                </DataList>
                <Button asChild variant="outline" intent="neutral">
                  <a href={`#${open.id}`}>Open full page</a>
                </Button>
              </div>
            )}
          </Sheet.Body>
        </Sheet>
      </AppFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("billing-api"));
    // Left open, so the story's accessibility check audits the sheet itself.
    await expect(await screen.findByRole("dialog")).toHaveTextContent("billing-api");
  },
};
