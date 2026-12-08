import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { DropdownMenu, DropdownMenuBody, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@sixthshift/design-system/dropdown-menu";
import { Heading } from "@sixthshift/design-system/heading";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { Select } from "@sixthshift/design-system/select";
import { Tabs } from "@sixthshift/design-system/tabs";
import type { Meta, StoryObj } from "@storybook/react";
import { Mail, MoreHorizontal, UserMinus, UserPlus } from "lucide-react";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Team and permissions/Members",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Member = { id: string; name: string; email: string; role: string; you?: boolean };
type Invite = { email: string; role: string; sent: string };

const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "developer", label: "Developer" },
  { value: "viewer", label: "Viewer" },
];

const MEMBERS: Member[] = [
  { id: "m1", name: "Mei Tanaka", email: "mei@acme.example", role: "owner", you: true },
  { id: "m2", name: "Jordan Lee", email: "jordan@acme.example", role: "admin" },
  { id: "m3", name: "Ana López", email: "ana@acme.example", role: "developer" },
  { id: "m4", name: "Sam Okafor", email: "sam@acme.example", role: "developer" },
  { id: "m5", name: "Priya Nair", email: "priya@acme.example", role: "viewer" },
];

const INVITES: Invite[] = [{ email: "lee@acme.example", role: "developer", sent: "2 days ago" }];

/**
 * **Use for** managing who's in a workspace and what they can do. The role
 * is the thing people come here to change, so it's editable in the row; the
 * rarer actions live in each row's ⋯ menu.
 *
 * - **Role as a Select in the row**, disabled where it can't change (your
 *   own, the only owner).
 * - **A ⋯ DropdownMenu per row** for the rest, with Remove last, in danger,
 *   after a separator, and confirmed in a dialog that says what they lose.
 * - **Pending invites on their own tab**, with Resend and Revoke.
 * - **Mark "you"**, so nobody removes themselves by mistake.
 */
export const Members: StoryObj = {
  name: "Members",
  render: () => {
    const [members, setMembers] = useState(MEMBERS);
    const [removing, setRemoving] = useState<Member | null>(null);
    const columns: DataTableColumn<Member>[] = [
      {
        id: "name",
        header: "Member",
        cell: (row) => (
          <span className="flex items-center gap-3">
            <Avatar name={row.name} aria-hidden />
            <span className="flex flex-col">
              <span className="font-medium">
                {row.name}
                {row.you && (
                  <Badge intent="neutral" variant="soft" className="ms-2">
                    You
                  </Badge>
                )}
              </span>
              <Muted className="text-xs">{row.email}</Muted>
            </span>
          </span>
        ),
      },
      {
        id: "role",
        header: "Role",
        cell: (row) => (
          <Select
            aria-label={`Role for ${row.name}`}
            size="sm"
            className="w-36"
            value={row.role}
            disabled={row.role === "owner"}
            onValueChange={(role) => setMembers(members.map((m) => (m.id === row.id ? { ...m, role } : m)))}
            options={ROLES}
          />
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        align: "end",
        cell: (row) =>
          row.you ? null : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" intent="neutral" size="sm" iconOnly aria-label={`Actions for ${row.name}`}>
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuBody>
                <DropdownMenuItem icon={<Mail />}>Email {row.name.split(" ")[0]}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem icon={<UserMinus />} intent="danger" onSelect={() => setRemoving(row)}>
                  Remove from workspace
                </DropdownMenuItem>
              </DropdownMenuBody>
            </DropdownMenu>
          ),
      },
    ];
    const inviteColumns: DataTableColumn<Invite>[] = [
      { id: "email", header: "Email", cell: (row) => row.email },
      { id: "role", header: "Role", cell: (row) => ROLES.find((r) => r.value === row.role)?.label },
      { id: "sent", header: "Sent", cell: (row) => row.sent },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        align: "end",
        cell: () => (
          <span className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" intent="neutral">
              Resend
            </Button>
            <Button size="sm" variant="ghost" intent="danger">
              Revoke
            </Button>
          </span>
        ),
      },
    ];
    return (
      <AppFrame current="team">
        <div className="flex max-w-5xl flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Heading>Team</Heading>
              <Muted>{members.length} members in Acme.</Muted>
            </div>
            <Button intent="brand">
              <UserPlus />
              Invite
            </Button>
          </div>
          <Tabs
            defaultValue="members"
            items={[
              {
                value: "members",
                label: "Members",
                badge: members.length,
                content: (
                  <Card>
                    <DataTable columns={columns} rows={members} getRowId={(row) => row.id} caption="Members" />
                  </Card>
                ),
              },
              {
                value: "invites",
                label: "Pending invites",
                badge: INVITES.length,
                content: (
                  <Card>
                    <DataTable columns={inviteColumns} rows={INVITES} getRowId={(row) => row.email} caption="Pending invites" />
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
        </div>
        {removing && (
          <Modal onOpenChange={(open) => !open && setRemoving(null)} closable size="sm" aria-label={`Remove ${removing.name}`}>
            <Modal.Header>Remove {removing.name}?</Modal.Header>
            <Modal.Body>
              <Muted>They'll lose access to every project in Acme straight away. Their deploys and comments stay.</Muted>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" intent="neutral" onClick={() => setRemoving(null)}>
                Cancel
              </Button>
              <Button
                intent="danger"
                onClick={() => {
                  setMembers(members.filter((m) => m.id !== removing.id));
                  setRemoving(null);
                }}
              >
                Remove
              </Button>
            </Modal.Footer>
          </Modal>
        )}
      </AppFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions for Priya Nair" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Remove from workspace" }));
    const dialog = await screen.findByRole("dialog", { name: "Remove Priya Nair" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Remove" }));
    await expect(canvas.queryByText("Priya Nair")).toBeNull();
  },
};
