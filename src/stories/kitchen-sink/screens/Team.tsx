import { Badge } from "@sixthshift/design-system/badge";
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "@sixthshift/design-system/breadcrumb";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { DataTable } from "@sixthshift/design-system/data-table";
import { Pagination } from "@sixthshift/design-system/pagination";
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
        <Breadcrumb className="mb-3">
          <BreadcrumbLink href="#workspace">Workspace</BreadcrumbLink>
          <BreadcrumbLink href="#settings">Settings</BreadcrumbLink>
          <BreadcrumbPage>Team</BreadcrumbPage>
        </Breadcrumb>
        <DataTable
          columns={memberColumns}
          rows={members}
          getRowId={(m) => m.id}
          caption="Workspace members"
          defaultSort={{ columnId: "name", direction: "asc" }}
          onRowClick={setMember}
        />
        <Pagination pageCount={9} defaultPage={3} aria-label="Team pages" className="mt-3 flex justify-end" />
      </Card>
      <Sheet open={member !== null} onOpenChange={(open) => !open && setMember(null)} closable size="sm">
        <Sheet.Header>{member?.name}</Sheet.Header>
        <Sheet.Body>
          {member && (
            <DataList>
              <DataListItem label="Email" copyable>
                {member.email}
              </DataListItem>
              <DataListItem label="Role">{member.role}</DataListItem>
              <DataListItem label="Status">
                <Badge intent={MEMBER_STATUS[member.status]} variant="soft" className="capitalize">
                  {member.status}
                </Badge>
              </DataListItem>
            </DataList>
          )}
        </Sheet.Body>
      </Sheet>
    </Screen>
  );
}
