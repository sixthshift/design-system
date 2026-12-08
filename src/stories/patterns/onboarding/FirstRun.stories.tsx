import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { FileCode, FolderGit2, Plus } from "lucide-react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Onboarding/First run",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** the real product, empty: what a new account sees before it
 * has any data. The empty state is the onboarding.
 *
 * - **Say what goes here** and what it's for, in a sentence.
 * - **One primary action**, plus one or two other ways in (a template, an
 *   import). docs/guide/situations/states.md: an empty page always suggests the next step.
 * - **Shape the empty space like the full one** (a placeholder card where
 *   the project cards will be), so the page doesn't change shape later.
 */
export const FirstRun: StoryObj = {
  name: "First run",
  render: () => (
    <AppFrame current="projects">
      <div className="flex max-w-4xl flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Heading>Projects</Heading>
          <Muted>Each project deploys a repository to its own URL.</Muted>
        </div>
        <Card variant="placeholder">
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-bg-brand-subtle text-fg-on-brand-subtle">
              <FolderGit2 aria-hidden className="size-6" />
            </span>
            <div className="flex max-w-sm flex-col gap-1">
              <span className="font-semibold">No projects yet</span>
              <Muted>Import a repository and it'll be live in about a minute.</Muted>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button intent="brand">
                <Plus />
                Import a repository
              </Button>
              <Button variant="outline" intent="neutral">
                <FileCode />
                Start from a template
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </AppFrame>
  ),
};
