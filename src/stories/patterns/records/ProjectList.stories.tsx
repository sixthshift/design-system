import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { Pagination } from "@sixthshift/design-system/pagination";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { Select } from "@sixthshift/design-system/select";
import type { Meta, StoryObj } from "@storybook/react";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { AppFrame } from "../AppFrame";
import { PROJECTS, type Project, STATUS_INTENT } from "./fixtures";

const meta = {
  title: "Patterns/List and detail/Table",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const PAGE_SIZE = 10;

/**
 * **Use for** any collection people browse and act on: projects, orders,
 * members. The densest everyday screen, and the test of whether a theme
 * stays readable with a lot on it.
 *
 * - **Title and one primary action** at the top ("New project").
 * - **Search first, then filters**, in one row above the table. Filters
 *   narrow; they never hide that they're on (the count says so), and "Clear"
 *   appears as soon as one is set.
 * - **The name links to the record**; status is a Badge, people an Avatar
 *   and a name.
 * - **Select rows for bulk actions**: the bar of actions replaces the
 *   filters while anything is selected, so it's never off screen.
 * - **Say what's shown** ("11–20 of 48") beside the pagination.
 * - **No matches is not an empty app**: say the filters found nothing, and
 *   offer to clear them.
 */
export const Table: StoryObj = {
  name: "Table",
  render: () => {
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("all");
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState<Set<string>>(new Set());

    const filtered = useMemo(
      () => PROJECTS.filter((p) => p.name.includes(query.trim().toLowerCase()) && (status === "all" || p.status === status)),
      [query, status]
    );
    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const current = Math.min(page, pageCount);
    const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
    const filtering = query !== "" || status !== "all";
    const allOnPage = rows.length > 0 && rows.every((row) => selected.has(row.id));
    const someOnPage = rows.some((row) => selected.has(row.id));

    const toggle = (id: string, on: boolean) => {
      const next = new Set(selected);
      if (on) next.add(id);
      else next.delete(id);
      setSelected(next);
    };
    const clear = () => {
      setQuery("");
      setStatus("all");
      setPage(1);
    };

    const columns: DataTableColumn<Project>[] = [
      {
        id: "select",
        header: (
          <Checkbox
            aria-label="Select all on this page"
            checked={allOnPage ? true : someOnPage ? "indeterminate" : false}
            onCheckedChange={(on) => {
              const next = new Set(selected);
              for (const row of rows) on ? next.add(row.id) : next.delete(row.id);
              setSelected(next);
            }}
          />
        ),
        cell: (row) => <Checkbox aria-label={`Select ${row.name}`} checked={selected.has(row.id)} onCheckedChange={(on) => toggle(row.id, on)} />,
        width: "2.5rem",
      },
      {
        id: "name",
        header: "Project",
        cell: (row) => (
          <Button asChild inline intent="neutral" className="font-medium">
            <a href={`#${row.id}`}>{row.name}</a>
          </Button>
        ),
        sortValue: (row) => row.name,
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => (
          <Badge intent={STATUS_INTENT[row.status]} variant="soft" className="capitalize">
            {row.status}
          </Badge>
        ),
        sortValue: (row) => row.status,
      },
      {
        id: "owner",
        header: "Owner",
        cell: (row) => (
          <span className="inline-flex items-center gap-2">
            <Avatar name={row.owner} size="sm" aria-hidden />
            {row.owner}
          </span>
        ),
        sortValue: (row) => row.owner,
      },
      { id: "region", header: "Region", cell: (row) => row.region, sortValue: (row) => row.region },
      { id: "updated", header: "Last deploy", cell: (row) => row.updatedLabel, sortValue: (row) => row.updatedMinutes, align: "end" },
    ];

    return (
      <AppFrame current="projects">
        <div className="flex max-w-6xl flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Heading>Projects</Heading>
              <Muted>Everything deployed from this workspace.</Muted>
            </div>
            <Button intent="brand">
              <Plus />
              New project
            </Button>
          </div>

          <Card>
            <div className="flex flex-col gap-4">
              {selected.size > 0 ? (
                <div className="flex h-9 flex-wrap items-center gap-3" role="toolbar" aria-label="Bulk actions">
                  <span className="font-medium text-sm">{selected.size} selected</span>
                  <Button size="sm" variant="outline" intent="neutral">
                    Pause
                  </Button>
                  <Button size="sm" variant="outline" intent="danger">
                    Delete
                  </Button>
                  <Button size="sm" variant="ghost" intent="neutral" className="ms-auto" onClick={() => setSelected(new Set())}>
                    Clear selection
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <SearchInput
                    aria-label="Search projects"
                    placeholder="Search projects…"
                    value={query}
                    onValueChange={(next) => {
                      setQuery(next);
                      setPage(1);
                    }}
                    className="w-64"
                  />
                  <Select
                    aria-label="Status"
                    className="w-40"
                    value={status}
                    onValueChange={(next) => {
                      setStatus(next);
                      setPage(1);
                    }}
                    options={[
                      { value: "all", label: "All statuses" },
                      { value: "live", label: "Live" },
                      { value: "building", label: "Building" },
                      { value: "failed", label: "Failed" },
                      { value: "paused", label: "Paused" },
                    ]}
                  />
                  {filtering && (
                    <Button size="md" variant="ghost" intent="neutral" onClick={clear}>
                      Clear filters
                    </Button>
                  )}
                </div>
              )}

              <DataTable
                columns={columns}
                rows={rows}
                getRowId={(row) => row.id}
                caption="Projects"
                defaultSort={{ columnId: "updated", direction: "asc" }}
                empty={
                  <div className="flex flex-col items-center gap-2 py-8 text-center">
                    <span className="font-medium">No projects match</span>
                    <Muted>Try a different name, or clear the filters.</Muted>
                    <Button size="sm" variant="outline" intent="neutral" onClick={clear}>
                      Clear filters
                    </Button>
                  </div>
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Muted>
                  {filtered.length === 0
                    ? "0 projects"
                    : `${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, filtered.length)} of ${filtered.length}${filtering ? " matching" : ""}`}
                </Muted>
                <Pagination pageCount={pageCount} page={current} onPageChange={setPage} size="sm" aria-label="Project pages" />
              </div>
            </div>
          </Card>
        </div>
      </AppFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Search projects"), "zzz");
    await expect(await canvas.findByText("No projects match")).toBeInTheDocument();
    await userEvent.click(canvas.getAllByRole("button", { name: "Clear filters" })[0] as HTMLElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select acme-website" }));
    await expect(await canvas.findByRole("toolbar", { name: "Bulk actions" })).toHaveTextContent("1 selected");
  },
};
