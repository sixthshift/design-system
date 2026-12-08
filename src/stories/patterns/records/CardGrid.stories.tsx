import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import type { Meta, StoryObj } from "@storybook/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";
import { PROJECTS, STATUS_INTENT } from "./fixtures";

const meta = {
  title: "Patterns/List and detail/Card grid",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** there are tens of items, not thousands, and each is
 * recognised at a glance more than compared: projects, workspaces, boards.
 * Cards trade density for character.
 *
 * - **Same facts on every card, in the same place**: name, status, owner,
 *   last activity. A card grid is still a list.
 * - **The whole card opens the item**; secondary actions stay off the card.
 * - **Switch to a table** once people need to sort or compare columns.
 */
export const CardGrid: StoryObj = {
  name: "Card grid",
  render: () => {
    const [query, setQuery] = useState("");
    const shown = PROJECTS.slice(0, 9).filter((p) => p.name.includes(query.trim().toLowerCase()));
    return (
      <AppFrame current="projects">
        <div className="flex max-w-6xl flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Heading>Projects</Heading>
            <div className="flex flex-wrap gap-2">
              <SearchInput aria-label="Search projects" placeholder="Search…" value={query} onValueChange={setQuery} className="w-56" />
              <Button intent="brand">
                <Plus />
                New project
              </Button>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((project) => (
              <li key={project.id}>
                <Card onClick={() => {}} aria-label={`Open ${project.name}`}>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{project.name}</span>
                      <Badge intent={STATUS_INTENT[project.status]} variant="soft" className="capitalize">
                        {project.status}
                      </Badge>
                    </div>
                    <Muted>{project.region}</Muted>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="inline-flex items-center gap-2">
                        <Avatar name={project.owner} size="sm" aria-hidden />
                        {project.owner}
                      </span>
                      <Muted className="text-xs">{project.updatedLabel}</Muted>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </AppFrame>
    );
  },
};
