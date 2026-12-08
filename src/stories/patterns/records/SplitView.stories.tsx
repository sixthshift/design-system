import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { cn } from "@sixthshift/design-system/utils";
import type { Meta, StoryObj } from "@storybook/react";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";
import { PROJECTS, STATUS_INTENT } from "./fixtures";

const meta = {
  title: "Patterns/List and detail/Split view",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** people work through items one after another (triage, review,
 * an inbox) and going back to the list each time would be slow. The list
 * stays on the left; the chosen item fills the right.
 *
 * - The list is narrow and scannable: a name and one line of status.
 * - The chosen item is highlighted in the list, so you can see where you are.
 * - On a phone it becomes list, then item, with Back, like the Settings
 *   sidebar.
 */
export const SplitView: StoryObj = {
  name: "Split view",
  render: () => {
    const items = PROJECTS.slice(0, 12);
    const [current, setCurrent] = useState(items[0]?.id ?? "");
    const [showList, setShowList] = useState(true);
    const [query, setQuery] = useState("");
    const project = items.find((p) => p.id === current) ?? items[0];
    const visible = items.filter((p) => p.name.includes(query.trim().toLowerCase()));
    return (
      <AppFrame current="projects">
        <div className="grid max-w-6xl not-narrow:grid-cols-[18rem_minmax(0,1fr)] gap-6">
          <div className={cn("flex flex-col gap-3", !showList && "narrow:hidden")}>
            <SearchInput aria-label="Search projects" placeholder="Search…" value={query} onValueChange={setQuery} />
            <ul className="flex flex-col gap-1" aria-label="Projects">
              {visible.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={p.id === current ? "true" : undefined}
                    onClick={() => {
                      setCurrent(p.id);
                      setShowList(false);
                    }}
                    className={cn(
                      "focus-visible:focus-ring flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-start transition-colors hover:bg-bg-subtle-hovered",
                      p.id === current && "bg-bg-subtle-pressed"
                    )}
                  >
                    <span className="font-medium text-sm">{p.name}</span>
                    {/* Full-strength on the selected row: the subtle grey fails contrast on its highlight. */}
                    <span className={cn("text-xs", p.id === current ? "text-fg-normal" : "text-fg-subtle")}>
                      {p.status} · {p.updatedLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {project && (
            <section aria-label={project.name} className={cn("flex flex-col gap-6", showList && "narrow:hidden")}>
              <Button variant="ghost" intent="neutral" size="sm" className="not-narrow:hidden self-start" onClick={() => setShowList(true)}>
                <ChevronLeft aria-hidden className="rtl:rotate-180" />
                All projects
              </Button>
              <div className="flex flex-wrap items-center gap-3">
                <Heading>{project.name}</Heading>
                <Badge intent={STATUS_INTENT[project.status]} variant="soft" className="capitalize">
                  {project.status}
                </Badge>
              </div>
              <DataList dividers>
                <DataListItem label="Owner">{project.owner}</DataListItem>
                <DataListItem label="Region">{project.region}</DataListItem>
                <DataListItem label="Last deploy">{project.updatedLabel}</DataListItem>
              </DataList>
              <Muted>Deploys, logs and settings for this project would follow here.</Muted>
            </section>
          )}
        </div>
      </AppFrame>
    );
  },
};
