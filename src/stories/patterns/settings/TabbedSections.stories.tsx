import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Separator } from "@sixthshift/design-system/separator";
import { Switch } from "@sixthshift/design-system/switch";
import { Tabs } from "@sixthshift/design-system/tabs";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { SettingsHeader, SettingsPage, useSavedStatus } from "./shared";

const meta = {
  title: "Patterns/Settings/Tabs",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** there are a handful of distinct groups, about three to five,
 * that people visit one at a time: a profile area, a project's settings.
 * More than five tabs and the labels start to crowd; use the sidebar.
 *
 * - Tab labels are short nouns for what's inside ("Profile", "Security").
 * - Each tab holds one or two cards, never a single long scroll.
 * - Destructive actions live on their own tab or at the very end, not
 *   between everyday settings.
 */
export const TabbedSections: StoryObj = {
  name: "Tabs",
  render: () => {
    const notifications = useSavedStatus();
    return (
      <SettingsPage>
        <SettingsHeader title="Account" description="How you sign in, and what we send you." />
        <Tabs
          defaultValue="profile"
          items={[
            {
              value: "profile",
              label: "Profile",
              content: (
                <Card title="Profile">
                  <div className="flex flex-col gap-4">
                    <FormField orientation="horizontal" label="Display name" description="Shown on comments and deploys.">
                      <TextInput className="w-56" defaultValue="Mei Tanaka" />
                    </FormField>
                    <Separator />
                    <FormField orientation="horizontal" label="Username" description="Your handle in URLs and mentions.">
                      <TextInput className="w-56" defaultValue="mei" />
                    </FormField>
                  </div>
                </Card>
              ),
            },
            {
              value: "security",
              label: "Security",
              content: (
                <Card title="Security">
                  <div className="flex flex-col gap-4">
                    <FormField orientation="horizontal" label="Password" description="Last changed 3 months ago.">
                      <Button variant="outline" intent="neutral" size="sm">
                        Change password
                      </Button>
                    </FormField>
                    <Separator />
                    <FormField orientation="horizontal" label="Two-factor authentication" description="A code from your phone each time you sign in.">
                      <Button variant="outline" intent="neutral" size="sm">
                        Set up
                      </Button>
                    </FormField>
                  </div>
                </Card>
              ),
            },
            {
              value: "notifications",
              label: "Notifications",
              content: (
                <Card title="Notifications" headerAction={notifications.status}>
                  <div className="flex flex-col gap-4">
                    <FormField orientation="horizontal" label="Email summary" description="Once a day.">
                      <Switch defaultChecked onCheckedChange={notifications.flash} />
                    </FormField>
                    <Separator />
                    <FormField orientation="horizontal" label="Product news" description="A few times a year.">
                      <Switch onCheckedChange={notifications.flash} />
                    </FormField>
                  </div>
                </Card>
              ),
            },
          ]}
        >
          <Tabs.List />
          <div className="mt-4">
            <Tabs.Panels />
          </div>
        </Tabs>
      </SettingsPage>
    );
  },
};
