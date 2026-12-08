import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import type { Meta, StoryObj } from "@storybook/react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Pricing/Billing overview",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Invoice = { id: string; date: string; amount: string; status: "paid" | "due" };
const INVOICES: Invoice[] = [
  { id: "INV-0042", date: "1 Dec 2026", amount: "$340.00", status: "due" },
  { id: "INV-0041", date: "1 Nov 2026", amount: "$340.00", status: "paid" },
  { id: "INV-0040", date: "1 Oct 2026", amount: "$320.00", status: "paid" },
];

const invoiceColumns: DataTableColumn<Invoice>[] = [
  { id: "id", header: "Invoice", cell: (row) => <span className="font-mono">{row.id}</span> },
  { id: "date", header: "Date", cell: (row) => row.date },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <Badge intent={row.status === "paid" ? "success" : "warning"} variant="soft" className="capitalize">
        {row.status}
      </Badge>
    ),
  },
  { id: "amount", header: "Amount", cell: (row) => row.amount, align: "end", className: "tabular-nums" },
];

/**
 * **Use for** the page people land on after they've bought: what they're
 * on, what it costs, how much they've used, and what they've paid.
 *
 * - **The plan** in a DataList with "Change plan" beside it.
 * - **Usage against limits** as ProgressBars, each with its numbers; amber
 *   when close to the limit, so it's noticed before it bites.
 * - **Invoices** newest first, with the one that's due marked.
 */
export const BillingOverview: StoryObj = {
  name: "Billing overview",
  render: () => (
    <AppFrame>
      <div className="flex max-w-3xl flex-col gap-6">
        <Heading>Billing</Heading>
        <Card
          title="Plan"
          headerAction={
            <Button size="sm" variant="outline" intent="neutral">
              Change plan
            </Button>
          }
        >
          <DataList dividers>
            <DataListItem label="Plan">Team, billed yearly</DataListItem>
            <DataListItem label="Seats">20 of 25</DataListItem>
            <DataListItem label="Next payment">$340.00 on 1 Jan 2027</DataListItem>
          </DataList>
        </Card>
        <Card title="Usage this month">
          <div className="flex flex-col gap-4">
            {/* ProgressBar's label names it for screen readers only, so each gets a visible one too. */}
            <div className="flex flex-col gap-1.5">
              <span className="text-sm">Build minutes</span>
              <ProgressBar label="Build minutes" completed={1840} total={3000} showFraction />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm">Bandwidth (GB) · close to the limit</span>
              <ProgressBar label="Bandwidth (GB)" completed={920} total={1000} showFraction intent="warning" />
            </div>
          </div>
        </Card>
        <Card title="Invoices">
          <DataTable columns={invoiceColumns} rows={INVOICES} getRowId={(row) => row.id} caption="Invoices" />
          <Muted className="mt-3">Invoices are emailed to billing@acme.example.</Muted>
        </Card>
      </div>
    </AppFrame>
  ),
};
