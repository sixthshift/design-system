import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { Message } from "@sixthshift/design-system/message";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import type { ReactNode } from "react";
import { environmentOptions, viewOptions } from "../fixtures";
import { Screen } from "../Screen";

/** The same handful of controls, so each surface is judged on identical content. */
function Sample({ id }: { id: string }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <TextInput aria-label={`Name on ${id}`} placeholder="Name" className="w-40" />
        <Select aria-label={`Environment on ${id}`} options={environmentOptions} defaultValue="staging" className="w-36" />
        <ToggleGroup type="single" size="sm" defaultValue="week" options={viewOptions} aria-label={`View on ${id}`} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Checkbox label="Remember" defaultChecked />
        <Switch label="Live" />
        <Badge intent="neutral" variant="soft">
          Draft
        </Badge>
        <Badge intent="success" variant="soft">
          Live
        </Badge>
        <Button size="sm" variant="outline" intent="neutral">
          Cancel
        </Button>
        <Button size="sm">Save</Button>
      </div>
    </div>
  );
}

/** A plain panel in a given background, standing in for an app region. */
const Panel = ({ label, className, children }: { label: string; className: string; children: ReactNode }) => (
  <div className={`flex flex-col gap-2 rounded-lg p-4 ${className}`}>
    <span className="font-medium text-xs">{label}</span>
    {children}
  </div>
);

/**
 * One sample on every surface an app puts controls on. Component stories
 * render on the page colour; real apps put the same TextInput in a sidebar
 * (`bg-subtle`), a card (`bg-surface`), a brand-tinted callout and a
 * Message. Soft fills that equal the surface they sit on vanish here, and a
 * theme that sets the surface apart from the page shows whether the
 * controls still hold.
 */
export function SurfacesScreen() {
  return (
    <Screen title="Surfaces" description="The same controls on every surface an app puts them on. Watch soft fills and borders against each background.">
      <Card title="Page and subtle" className="lg:col-span-2">
        <div className="grid gap-3 md:grid-cols-2">
          <Panel label="Page (bg-normal)" className="border border-border-subtle bg-bg-normal">
            <Sample id="page" />
          </Panel>
          <Panel label="Sidebar (bg-subtle)" className="bg-bg-subtle">
            <Sample id="subtle" />
          </Panel>
        </div>
      </Card>

      <Card title="Card (bg-surface)">
        <Sample id="card" />
      </Card>

      <Card title="Brand tint">
        <Panel label="Callout (bg-brand-subtle)" className="border border-border-brand-subtle bg-bg-brand-subtle">
          <Sample id="brand tint" />
        </Panel>
      </Card>

      <Card title="Inside messages" className="lg:col-span-2">
        <div className="grid gap-3 md:grid-cols-2">
          <Message intent="neutral" title="Neutral message">
            <Sample id="neutral message" />
          </Message>
          <Message intent="warning" title="Warning message">
            <Sample id="warning message" />
          </Message>
        </div>
      </Card>
    </Screen>
  );
}
