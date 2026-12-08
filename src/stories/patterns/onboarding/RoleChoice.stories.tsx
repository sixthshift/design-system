import { Button } from "@sixthshift/design-system/button";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { OnboardingFrame } from "./OnboardingFrame";

const meta = {
  title: "Patterns/Onboarding/Role choice",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const ROLES = [
  { value: "developer", label: "Developer" },
  { value: "designer", label: "Designer" },
  { value: "manager", label: "Manager" },
  { value: "other", label: "Something else" },
];

const NEXT: Record<string, string> = {
  developer: "We'll start you at your projects and the CLI.",
  designer: "We'll start you at previews, where you review changes.",
  manager: "We'll start you at the team overview and approvals.",
  other: "We'll start you at the dashboard.",
};

/**
 * **Use when** different people need different first screens, and one
 * question tells you which. Ask it once, as a choice, and say what it
 * changes.
 *
 * - One question, big targets, no typing.
 * - Show what the answer does before they commit ("We'll start you at…").
 * - Always an "other" answer, and a way to skip.
 */
export const RoleChoice: StoryObj = {
  name: "Role choice",
  render: () => {
    const [role, setRole] = useState("developer");
    return (
      <OnboardingFrame onSkip={() => {}}>
        <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl border border-border-normal bg-bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-1">
            <Heading>What best describes you?</Heading>
            <Muted>So we can open Acme Cloud where you'll want it.</Muted>
          </div>
          <RadioButtonGroup appearance="separate" aria-label="Your role" value={role} onValueChange={setRole} options={ROLES} />
          <Muted role="status">{NEXT[role]}</Muted>
          <Button intent="brand" className="self-end">
            Continue
          </Button>
        </div>
      </OnboardingFrame>
    );
  },
};
