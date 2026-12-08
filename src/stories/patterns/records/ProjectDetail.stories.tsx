import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "@sixthshift/design-system/breadcrumb";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { Tabs } from "@sixthshift/design-system/tabs";
import type { Meta, StoryObj } from "@storybook/react";
import { ExternalLink, Rocket } from "lucide-react";
import { AppFrame } from "../AppFrame";
import { ACTIVITY, DEPLOYMENTS, type Deployment, STATUS_INTENT } from "./fixtures";

const meta = {
  title: "Patterns/List and detail/Detail page",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const deploymentColumns: DataTableColumn<Deployment>[] = [
  {
    id: "commit",
    header: "Commit",
    cell: (row) => (
      <span className="flex flex-col">
        <span className="font-medium">{row.commit}</span>
        <Muted className="text-xs">{row.branch}</Muted>
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <Badge intent={STATUS_INTENT[row.status]} variant="soft" className="capitalize">
        {row.status}
      </Badge>
    ),
  },
  { id: "by", header: "By", cell: (row) => row.by },
  { id: "when", header: "When", cell: (row) => row.when, align: "end" },
];

/**
 * **Use for** one record: a project, an order, a customer. The pair to the
 * List page, reached by its name.
 *
 * - **Breadcrumb back to the list**, then the name, its status and the one
 *   or two actions that matter most. Everything else is in the tabs.
 * - **The facts in a DataList** beside the main content on wide screens,
 *   under it on phones: things people glance at, not read.
 * - **Related items in tabs** (deployments, activity), each a small table or
 *   list with its own "View all".
 * - **Settings live on their own page**, linked, not as a tab of forms here.
 */
export const DetailPage: StoryObj = {
  name: "Detail page",
  render: () => (
    <AppFrame current="projects">
      <div className="flex max-w-6xl flex-col gap-6">
        <Breadcrumb>
          <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
          <BreadcrumbPage>acme-website</BreadcrumbPage>
        </Breadcrumb>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <Heading>acme-website</Heading>
              <Badge intent="success" variant="soft">
                Live
              </Badge>
            </div>
            <Muted>Production deploys from main. Every branch gets a preview.</Muted>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" intent="neutral">
              <a href="#visit">
                <ExternalLink />
                Visit
              </a>
            </Button>
            <Button intent="brand">
              <Rocket />
              Deploy
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Tabs
            defaultValue="deployments"
            items={[
              {
                value: "deployments",
                label: "Deployments",
                badge: DEPLOYMENTS.length,
                content: (
                  <Card>
                    <DataTable columns={deploymentColumns} rows={DEPLOYMENTS} getRowId={(row) => row.id} caption="Recent deployments" />
                  </Card>
                ),
              },
              {
                value: "activity",
                label: "Activity",
                content: (
                  <Card>
                    <ul className="flex flex-col">
                      {ACTIVITY.map((item) => (
                        <li key={item.what} className="flex items-center gap-3 border-border-subtle border-b py-3 last:border-b-0">
                          <Avatar name={item.who} size="sm" aria-hidden />
                          <span className="flex-1 text-sm">
                            <span className="font-medium">{item.who}</span> {item.what}
                          </span>
                          <Muted className="text-xs">{item.when}</Muted>
                        </li>
                      ))}
                    </ul>
                  </Card>
                ),
              },
            ]}
          >
            <div className="flex flex-col gap-4">
              <Tabs.List />
              <Tabs.Panels />
            </div>
          </Tabs>

          <Card title="Details">
            <DataList orientation="vertical" dividers>
              <DataListItem label="Domain">acme.example</DataListItem>
              <DataListItem label="Region">Sydney</DataListItem>
              <DataListItem label="Framework">Next.js</DataListItem>
              <DataListItem label="Owner">
                <span className="inline-flex items-center gap-2">
                  <Avatar name="Mei Tanaka" size="sm" aria-hidden />
                  Mei Tanaka
                </span>
              </DataListItem>
              <DataListItem label="Project ID" mono copyable>
                prj_8f3c2a1e
              </DataListItem>
            </DataList>
          </Card>
        </div>
      </div>
    </AppFrame>
  ),
};
