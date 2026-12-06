import { Badge } from "@sixthshift/design-system/badge";
import { Card } from "@sixthshift/design-system/card";
import { DataTable } from "@sixthshift/design-system/data-table";
import { Field } from "@sixthshift/design-system/field";
import { Sheet } from "@sixthshift/design-system/sheet";
import { useState } from "react";
import { MEMBER_STATUS, type Member, memberColumns, members } from "../fixtures";
import { Screen } from "../Screen";

export function TeamScreen() {
  const [member, setMember] = useState<Member | null>(null);
  return (
    <Screen title="Team" description="A sortable table of members. Click a row for its detail sheet.">
      {/* Team table */}
      <Card
        title="Team"
        headerAction={
          <Badge intent="neutral" variant="soft">
            {members.length} members
          </Badge>
        }
        className="lg:col-span-2"
      >
        <DataTable
          columns={memberColumns}
          rows={members}
          getRowId={(m) => m.id}
          caption="Workspace members"
          defaultSort={{ columnId: "name", direction: "asc" }}
          onRowClick={setMember}
        />
      </Card>
      <Sheet open={member !== null} onOpenChange={(open) => !open && setMember(null)} closable size="sm">
        <Sheet.Header>{member?.name}</Sheet.Header>
        <Sheet.Body>
          {member && (
            <div className="flex flex-col gap-3">
              <Field label="Email">{member.email}</Field>
              <Field label="Role" mono={false}>
                {member.role}
              </Field>
              <Field label="Status" mono={false}>
                <Badge intent={MEMBER_STATUS[member.status]} variant="soft" className="capitalize">
                  {member.status}
                </Badge>
              </Field>
            </div>
          )}
        </Sheet.Body>
      </Sheet>
    </Screen>
  );
}
