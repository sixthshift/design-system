import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DatePicker } from "@sixthshift/design-system/date-picker";
import { Muted } from "@sixthshift/design-system/muted";
import { NumberStepper } from "@sixthshift/design-system/number-stepper";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { Select } from "@sixthshift/design-system/select";
import { TagInput } from "@sixthshift/design-system/tag-input";
import { TextInput } from "@sixthshift/design-system/text-input";
import { TimePicker } from "@sixthshift/design-system/time-picker";
import { Toggle } from "@sixthshift/design-system/toggle";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { Filter } from "lucide-react";
import { environmentOptions, viewOptions } from "../fixtures";
import { Screen } from "../Screen";

const noop = () => {};

/**
 * Different components side by side in the toolbars apps actually build.
 * Each component's stories hold it against itself; only here do an TextInput,
 * a Select and a Button share a row, where a 1px height difference or a
 * mismatched corner shows at once. Every `data-align-row` is checked by
 * kitchen-sink.visual.test.tsx: all its direct children must be one height.
 *
 * Fields and buttons share one size scale (src/internal/field.ts), so each
 * size gets its own row: a field and a button of the same `size` must line up.
 */
export function AlignmentScreen() {
  return (
    <Screen title="Alignment" description="Different components sharing a toolbar row. Heights, baselines and corners should line up.">
      <Card title="Filter bar, medium" className="lg:col-span-2">
        <div data-align-row="md" className="flex flex-wrap items-center gap-2">
          <SearchInput aria-label="Search orders" placeholder="Search orders…" value="" onValueChange={noop} className="w-56" />
          <Select aria-label="Environment" options={environmentOptions} defaultValue="production" className="w-40" />
          <DatePicker className="w-44" />
          <TimePicker />
          <TextInput aria-label="Reference" placeholder="Reference" className="w-32" />
          <NumberStepper aria-label="Limit" defaultValue={50} />
          <ToggleGroup type="single" defaultValue="week" options={viewOptions} aria-label="View" />
          <Toggle variant="outline" aria-label="Filters" iconOnly>
            <Filter />
          </Toggle>
          <Button variant="outline" intent="neutral">
            Reset
          </Button>
          <Button>Apply</Button>
        </div>
      </Card>

      <Card title="Field with tags">
        <div data-align-row="md" className="flex items-center gap-2">
          <TagInput value={["urgent", "api"]} onValueChange={noop} aria-label="Labels" className="flex-1" />
          <Button>Save</Button>
        </div>
      </Card>

      <Card title="Small and large" className="lg:col-span-2">
        <div className="flex flex-col gap-3">
          <Muted>A field and a button of the same size share a row.</Muted>
          <div data-align-row="sm" className="flex flex-wrap items-center gap-2">
            <SearchInput aria-label="Search, small" placeholder="Search…" value="" onValueChange={noop} size="sm" className="w-40" />
            <Select aria-label="Environment, small" options={environmentOptions} defaultValue="production" size="sm" className="w-32" />
            <TextInput aria-label="Reference, small" placeholder="Reference" size="sm" className="w-28" />
            <TimePicker size="sm" />
            <NumberStepper aria-label="Small stepper" size="sm" defaultValue={2} />
            <ToggleGroup type="single" size="sm" defaultValue="day" options={viewOptions} aria-label="Small view" />
            <Toggle size="sm" variant="outline" aria-label="Small filter" iconOnly>
              <Filter />
            </Toggle>
            <Button size="sm" variant="outline" intent="neutral">
              Cancel
            </Button>
            <Button size="sm">Save</Button>
          </div>
          <div data-align-row="lg" className="flex flex-wrap items-center gap-2">
            <SearchInput aria-label="Search, large" placeholder="Search…" value="" onValueChange={noop} size="lg" className="w-40" />
            <Select aria-label="Environment, large" options={environmentOptions} defaultValue="production" size="lg" className="w-32" />
            <DatePicker size="lg" />
            <NumberStepper aria-label="Large stepper" size="lg" defaultValue={2} />
            <ToggleGroup type="single" size="lg" defaultValue="month" options={viewOptions} aria-label="Large view" />
            <Toggle size="lg" variant="outline" aria-label="Large filter" iconOnly>
              <Filter />
            </Toggle>
            <Button size="lg">Continue</Button>
          </div>
        </div>
      </Card>
    </Screen>
  );
}
