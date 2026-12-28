import { ActionBar } from "@sixthshift/design-system/action-bar";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Team and permissions/Roles matrix",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const ROLES = ["Admin", "Developer", "Viewer"] as const;
type Role = (typeof ROLES)[number];
type Permission = { id: string; label: string; description: string };

const PERMISSIONS: Permission[] = [
  { id: "view", label: "View projects", description: "See projects, deploys and logs." },
  { id: "deploy", label: "Deploy", description: "Ship to production." },
  { id: "settings", label: "Change project settings", description: "Domains, variables, build commands." },
  { id: "members", label: "Manage members", description: "Invite, remove and change roles." },
  { id: "billing", label: "Manage billing", description: "Plans, payment and invoices." },
];

const START: Record<Role, string[]> = {
  Admin: ["view", "deploy", "settings", "members", "billing"],
  Developer: ["view", "deploy", "settings"],
  Viewer: ["view"],
};

/**
 * **Use for** deciding what each role can do, when roles are configurable.
 * Permissions down the side, roles across the top, a checkbox where they
 * meet.
 *
 * - **Each permission says what it allows**, under its name.
 * - **Every checkbox is named** for both its row and column ("Developer can
 *   deploy"), since a screen reader hears one cell at a time.
 * - **Changes are saved together** with the save bar: a half-applied set of
 *   permissions is worse than none.
 * - **The owner isn't a column**: owners can do everything, always.
 */
export const RolesMatrix: StoryObj = {
  name: "Roles matrix",
  render: () => {
    const [grants, setGrants] = useState(START);
    const dirty = JSON.stringify(grants) !== JSON.stringify(START);
    const toggle = (role: Role, id: string, on: boolean) => setGrants({ ...grants, [role]: on ? [...grants[role], id] : grants[role].filter((p) => p !== id) });
    const columns: DataTableColumn<Permission>[] = [
      {
        id: "permission",
        header: "Permission",
        cell: (row) => (
          <span className="flex flex-col">
            <span className="font-medium">{row.label}</span>
            <Muted className="text-xs">{row.description}</Muted>
          </span>
        ),
      },
      ...ROLES.map((role) => ({
        id: role,
        header: role,
        align: "center" as const,
        cell: (row: Permission) => (
          <span className="inline-flex">
            <Checkbox
              aria-label={`${role} can ${row.label.toLowerCase()}`}
              checked={grants[role].includes(row.id)}
              onCheckedChange={(on) => toggle(role, row.id, on)}
            />
          </span>
        ),
      })),
    ];
    return (
      <AppFrame current="team">
        <div className="flex max-w-4xl flex-col gap-6">
          <div className="flex flex-col gap-1">
            <Heading>Roles</Heading>
            <Muted>What each role can do in Acme. Owners can do everything.</Muted>
          </div>
          <Card>
            <DataTable columns={columns} rows={PERMISSIONS} getRowId={(row) => row.id} caption="Permissions by role" />
          </Card>
          <ActionBar variant="floating" role="status" className={dirty ? "animate-slide-up-in" : "hidden"} message={dirty && "You have unsaved changes"}>
            {dirty && (
              <>
                <Button type="button" variant="ghost" intent="neutral" onClick={() => setGrants(START)}>
                  Discard
                </Button>
                <Button type="button" intent="brand" onClick={() => {}}>
                  Save
                </Button>
              </>
            )}
          </ActionBar>
        </div>
      </AppFrame>
    );
  },
};
