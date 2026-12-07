import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { FormField } from "@sixthshift/design-system/form-field";
import { Message } from "@sixthshift/design-system/message";
import { Select } from "@sixthshift/design-system/select";
import { Steps } from "@sixthshift/design-system/steps";
import { Tabs } from "@sixthshift/design-system/tabs";
import { TagChip } from "@sixthshift/design-system/tag-chip";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Toast } from "@sixthshift/design-system/toast";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { Screen } from "../Screen";

const LONG = "Quarterly infrastructure capacity review for the Asia-Pacific region, including the failover drill";
const URL = "https://example.com/deployments/api/main/7f3c2a91e4b8d6f0a1c3e5b7d9f1a3c5e7b9d1f3/logs?tail=500&follow=true";

type Row = { id: string; name: string; owner: string; note: string };
const rows: Row[] = [
  { id: "1", name: LONG, owner: "Maximilian Alexander von Habsburg-Lothringen", note: URL },
  { id: "2", name: "api", owner: "Sam", note: "—" },
];
const columns: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", cell: (r) => r.name },
  { id: "owner", header: "Owner", cell: (r) => r.owner },
  { id: "note", header: "Link", cell: (r) => r.note },
];

const manyTags = [
  "design-system",
  "infrastructure",
  "q3-planning",
  "customer-reported",
  "regression",
  "performance",
  "accessibility",
  "needs-triage",
  "blocked-on-legal",
  "good-first-issue",
];

/**
 * Content a designer never mocks up: long labels, unbroken strings, many items.
 * Each card asks one question: does it wrap, truncate or overflow, and is
 * that the right one? kitchen-sink.visual.test.tsx fails if anything spills
 * out of its card in any theme.
 */
export function StressScreen() {
  return (
    <Screen title="Stress" description="Long labels, unbroken strings and many items. Does each wrap, truncate or overflow, and is that the right one?">
      <Card title={LONG}>
        <div className="flex flex-col gap-3">
          <Button className="max-w-full">{LONG}</Button>
          <Badge intent="warning" variant="soft">
            {LONG}
          </Badge>
          <DataList>
            <DataListItem label="Unbroken URL" mono copyable>
              {URL}
            </DataListItem>
          </DataList>
        </div>
      </Card>

      <Card title="Many items">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {manyTags.map((tag) => (
              <TagChip key={tag} tag={tag} onRemove={() => {}} />
            ))}
          </div>
          <Tabs
            items={["Overview", "Deployments", "Environments", "Logs", "Metrics", "Alerts", "Settings", "Billing"].map((label) => ({
              value: label.toLowerCase(),
              label,
              content: <span className="sr-only">{label} panel.</span>,
            }))}
            defaultValue="overview"
          >
            <Tabs.List />
            <Tabs.Panels />
          </Tabs>
          <ToggleGroup
            type="single"
            defaultValue="d"
            aria-label="Range"
            options={["1h", "6h", "1d", "7d", "30d", "90d", "1y", "All time"].map((label, i) => ({ value: String.fromCharCode(97 + i), label }))}
          />
        </div>
      </Card>

      <Card title="Long values in fields">
        <div className="flex flex-col gap-3">
          <FormField label={LONG} description={`${LONG}. ${LONG}.`}>
            <TextInput defaultValue={URL} />
          </FormField>
          <FormField label="Long option">
            <Select
              aria-label="Long option"
              options={[
                { value: "long", label: LONG },
                { value: "short", label: "Short" },
              ]}
              defaultValue="long"
            />
          </FormField>
          <Steps aria-label="Long step labels" steps={[{ label: "Connect your repository" }, { label: LONG }, { label: "Done" }]} current={1} />
        </div>
      </Card>

      <Card title="Long messages">
        <div className="flex flex-col gap-3">
          <Message intent="danger" title={LONG} size="sm">
            {URL}
          </Message>
          <Toast standalone={false} intent="warning" title={LONG} action="Review" onAction={() => {}} onClose={() => {}}>
            {`${LONG}. ${LONG}.`}
          </Toast>
        </div>
      </Card>

      <Card title="Table with long cells" className="lg:col-span-2">
        <DataTable columns={columns} rows={rows} getRowId={(r) => r.id} caption="Long cell content" />
      </Card>
    </Screen>
  );
}
