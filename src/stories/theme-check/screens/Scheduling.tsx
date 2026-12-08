import { Card } from "@sixthshift/design-system/card";
import { DateRangePicker } from "@sixthshift/design-system/date-range-picker";
import { DateTimePicker } from "@sixthshift/design-system/datetime-picker";
import { DateTimeRangePicker } from "@sixthshift/design-system/datetime-range-picker";
import { FormField } from "@sixthshift/design-system/form-field";
import { TimePicker } from "@sixthshift/design-system/time-picker";
import { Screen } from "../Screen";

export function SchedulingScreen() {
  return (
    <Screen title="Scheduling" description="Every date and time picker, open one to see its panel.">
      {/* Scheduling */}
      <Card title="Scheduling" className="lg:col-span-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Trip dates">
            <DateRangePicker />
          </FormField>
          <FormField label="Daily standup">
            <TimePicker />
          </FormField>
          <FormField label="Release at">
            <DateTimePicker />
          </FormField>
          {/* Full row: the range picker has a fixed minimum width (two date-time
              fields side by side) and does not shrink below it. */}
          <FormField label="Maintenance window" className="sm:col-span-2">
            <DateTimeRangePicker />
          </FormField>
        </div>
      </Card>
    </Screen>
  );
}
