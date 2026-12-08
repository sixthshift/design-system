import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import { Select } from "@sixthshift/design-system/select";
import { Separator } from "@sixthshift/design-system/separator";
import { Switch } from "@sixthshift/design-system/switch";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SettingsHeader, SettingsPage, useSavedStatus } from "./shared";

const meta = {
  title: "Patterns/Settings/Stacked sections",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** there are only a few settings, say under twenty in three or
 * four groups. Everything is on one page, so there is nothing to navigate
 * and nothing to lose.
 *
 * - One card per group, titled for the task ("Notifications"), not the
 *   system behind it.
 * - Each setting is a horizontal FormField: what it is and what it does on
 *   the left, the control on the right.
 * - These settings take effect on their own, so they save instantly and
 *   confirm with a quiet "Saved" by the card's title.
 */
export const StackedSections: StoryObj = {
  name: "Stacked sections",
  render: () => {
    const notifications = useSavedStatus();
    const appearance = useSavedStatus();
    const [theme, setTheme] = useState("system");
    return (
      <SettingsPage>
        <SettingsHeader description="Your preferences, for every workspace you belong to." />
        <Card title="Notifications" headerAction={notifications.status}>
          <div className="flex flex-col gap-4">
            <FormField orientation="horizontal" label="Email summary" description="A digest of activity in your workspaces, once a day.">
              <Switch defaultChecked onCheckedChange={notifications.flash} />
            </FormField>
            <Separator />
            <FormField orientation="horizontal" label="Deploy failures" description="An email the moment a production deploy fails.">
              <Switch defaultChecked onCheckedChange={notifications.flash} />
            </FormField>
            <Separator />
            <FormField orientation="horizontal" label="Mentions" description="When someone mentions you in a comment.">
              <Switch onCheckedChange={notifications.flash} />
            </FormField>
          </div>
        </Card>
        <Card title="Appearance" headerAction={appearance.status}>
          <div className="flex flex-col gap-4">
            <FormField orientation="horizontal" label="Theme" description="System follows your device's light or dark setting.">
              <RadioButtonGroup
                appearance="segmented"
                orientation="horizontal"
                aria-label="Theme"
                value={theme}
                onValueChange={(next) => {
                  setTheme(next);
                  appearance.flash();
                }}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                  { value: "system", label: "System" },
                ]}
              />
            </FormField>
            <Separator />
            <FormField orientation="horizontal" label="Start of week" description="Used by calendars and date pickers.">
              <Select
                className="w-36"
                defaultValue="monday"
                onValueChange={appearance.flash}
                options={[
                  { value: "monday", label: "Monday" },
                  { value: "sunday", label: "Sunday" },
                ]}
              />
            </FormField>
          </div>
        </Card>
      </SettingsPage>
    );
  },
};
