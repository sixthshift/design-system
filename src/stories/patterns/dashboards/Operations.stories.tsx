import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import type { Meta, StoryObj } from "@storybook/react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Dashboards/Operations",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Service = { name: string; status: "operational" | "degraded" | "down"; latency: string; uptime: string };
const SERVICES: Service[] = [
  { name: "API", status: "operational", latency: "84 ms", uptime: "99.99%" },
  { name: "Builds", status: "degraded", latency: "2.1 s", uptime: "99.82%" },
  { name: "Edge network", status: "operational", latency: "21 ms", uptime: "100%" },
  { name: "Webhooks", status: "down", latency: "—", uptime: "98.40%" },
];
const INTENT = { operational: "success", degraded: "warning", down: "danger" } as const;

const columns: DataTableColumn<Service>[] = [
  { id: "name", header: "Service", cell: (row) => <span className="font-medium">{row.name}</span> },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <Badge intent={INTENT[row.status]} variant="soft" className="capitalize">
        {row.status}
      </Badge>
    ),
  },
  { id: "latency", header: "Latency", cell: (row) => row.latency, align: "end", className: "tabular-nums" },
  { id: "uptime", header: "Uptime (30 days)", cell: (row) => row.uptime, align: "end", className: "tabular-nums" },
];

/**
 * **Use for** watching things that can break: services, queues, capacity.
 * The page's job is to make a problem impossible to miss and everything else
 * easy to ignore.
 *
 * - **Problems first**, as alerts above everything, worst first, each with
 *   the action that helps.
 * - **Status as colour and a word**, never colour alone.
 * - **Capacity as bars against limits**, amber before red.
 */
export const Operations: StoryObj = {
  name: "Operations",
  render: () => (
    <AppFrame current="dashboard">
      <div className="flex max-w-6xl flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Heading>Status</Heading>
          <Muted>Updated every 30 seconds.</Muted>
        </div>
        <div className="flex flex-col gap-3">
          <Message
            intent="danger"
            title="Webhooks are down."
            actions={
              <Button size="sm" variant="outline" intent="danger">
                View incident
              </Button>
            }
          >
            Deliveries are queued and will retry. Started 14 min ago.
          </Message>
          <Message intent="warning" title="Builds are slower than usual.">
            Queue time is about 2 minutes. We're adding capacity.
          </Message>
        </div>
        <Card title="Services">
          <DataTable columns={columns} rows={SERVICES} getRowId={(row) => row.name} caption="Services" />
        </Card>
        <Card title="Capacity">
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { label: "Build workers", used: 44, total: 50, intent: "warning" as const },
              { label: "Storage (TB)", used: 3.1, total: 10, intent: "brand" as const },
              { label: "Bandwidth (TB)", used: 7.4, total: 20, intent: "brand" as const },
            ].map((bar) => (
              <div key={bar.label} className="flex flex-col gap-1.5">
                <span className="text-sm">{bar.label}</span>
                <ProgressBar label={bar.label} completed={bar.used} total={bar.total} showFraction intent={bar.intent} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppFrame>
  ),
};
