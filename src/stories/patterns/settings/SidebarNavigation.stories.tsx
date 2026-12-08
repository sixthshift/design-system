import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { NavList, NavListGroup, NavListItem } from "@sixthshift/design-system/nav-list";
import { Select } from "@sixthshift/design-system/select";
import { Separator } from "@sixthshift/design-system/separator";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { Bell, ChevronLeft, CreditCard, KeyRound, Palette, User, Users } from "lucide-react";
import { type ReactNode, useState } from "react";
import { SettingsHeader, useSavedStatus } from "./shared";

const meta = {
  title: "Patterns/Settings/Sidebar",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Section = { id: string; label: string; icon: ReactNode; group: "Account" | "Workspace" };

const SECTIONS: Section[] = [
  { id: "profile", label: "Profile", icon: <User />, group: "Account" },
  { id: "notifications", label: "Notifications", icon: <Bell />, group: "Account" },
  { id: "appearance", label: "Appearance", icon: <Palette />, group: "Account" },
  { id: "security", label: "Security", icon: <KeyRound />, group: "Account" },
  { id: "members", label: "Members", icon: <Users />, group: "Workspace" },
  { id: "billing", label: "Billing", icon: <CreditCard />, group: "Workspace" },
];

/** One section's content. Placeholder rows keep the pattern about the frame, not the forms. */
function SectionContent({ id }: { id: string }) {
  const saved = useSavedStatus();
  const section = SECTIONS.find((s) => s.id === id) ?? SECTIONS[0]!;
  if (id === "notifications") {
    return (
      <Card title="Notifications" headerAction={saved.status}>
        <div className="flex flex-col gap-4">
          <FormField orientation="horizontal" label="Email summary" description="Once a day.">
            <Switch defaultChecked onCheckedChange={saved.flash} />
          </FormField>
          <Separator />
          <FormField orientation="horizontal" label="Deploy failures" description="The moment a production deploy fails.">
            <Switch defaultChecked onCheckedChange={saved.flash} />
          </FormField>
        </div>
      </Card>
    );
  }
  if (id === "appearance") {
    return (
      <Card title="Appearance" headerAction={saved.status}>
        <FormField orientation="horizontal" label="Density" description="How much fits on screen.">
          <Select
            className="w-36"
            defaultValue="comfortable"
            onValueChange={saved.flash}
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "compact", label: "Compact" },
            ]}
          />
        </FormField>
      </Card>
    );
  }
  return (
    <Card title={section.label}>
      <div className="flex flex-col gap-4">
        <FormField orientation="horizontal" label="Display name" description="Shown on comments and deploys.">
          <TextInput className="w-56" defaultValue="Mei Tanaka" />
        </FormField>
        <Separator />
        <FormField orientation="horizontal" label="Password" description="Last changed 3 months ago.">
          <Button variant="outline" intent="neutral" size="sm">
            Change password
          </Button>
        </FormField>
      </div>
    </Card>
  );
}

/**
 * **Use when** there are many groups, or they will grow: the default for most
 * products. A sidebar holds any number of sections and shows where you are.
 *
 * - Split **personal** settings (Account) from **organisation** settings
 *   (Workspace), and show each person only the groups their role can change.
 * - Name sections for the task, in plain words.
 * - On a phone the sidebar becomes the first screen: a list of sections.
 *   Choosing one opens it, with a Back link to the list. Try the Phone
 *   viewport.
 */
export const SidebarNavigation: StoryObj = {
  name: "Sidebar",
  render: () => {
    const [current, setCurrent] = useState("profile");
    // Phones show one pane at a time: the list, or the chosen section.
    const [showList, setShowList] = useState(true);
    const groups = ["Account", "Workspace"] as const;
    return (
      <main className="min-h-screen bg-bg-normal p-6 text-fg-normal sm:p-10">
        <div className="mx-auto flex max-w-5xl flex-col gap-8">
          <SettingsHeader />
          <div className="grid not-narrow:grid-cols-[14rem_minmax(0,1fr)] gap-8">
            <NavList aria-label="Settings" className={showList ? "" : "narrow:hidden"}>
              {groups.map((group) => (
                <NavListGroup key={group} title={group}>
                  {SECTIONS.filter((s) => s.group === group).map((section) => (
                    <NavListItem
                      key={section.id}
                      href={`#${section.id}`}
                      icon={section.icon}
                      current={section.id === current}
                      onClick={(event) => {
                        event.preventDefault();
                        setCurrent(section.id);
                        setShowList(false);
                      }}
                    >
                      {section.label}
                    </NavListItem>
                  ))}
                </NavListGroup>
              ))}
            </NavList>
            <div className={showList ? "flex narrow:hidden flex-col gap-4" : "flex flex-col gap-4"}>
              <Button variant="ghost" intent="neutral" size="sm" className="not-narrow:hidden self-start" onClick={() => setShowList(true)}>
                <ChevronLeft aria-hidden className="rtl:rotate-180" />
                All settings
              </Button>
              <SectionContent key={current} id={current} />
            </div>
          </div>
        </div>
      </main>
    );
  },
};
