import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { Select } from "@sixthshift/design-system/select";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { OnboardingFrame } from "./OnboardingFrame";

const meta = {
  title: "Patterns/Onboarding/Single page",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** setup is two or three questions: steps would add clicks, not
 * clarity. One form, one button.
 *
 * - Fill what you can guess (the region from their location, the name from
 *   their email domain) so most people just press the button.
 * - Every field says why it's asked.
 */
export const SinglePage: StoryObj = {
  name: "Single page",
  render: () => (
    <OnboardingFrame>
      <form
        className="flex w-full max-w-md flex-col gap-6 rounded-xl border border-border-normal bg-bg-surface p-6 shadow-sm sm:p-8"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex flex-col gap-1">
          <Heading>Set up your workspace</Heading>
          <Muted>Two quick things, then you're in.</Muted>
        </div>
        <FormField label="Workspace name" description="We guessed from your email. Change it if you like.">
          <TextInput defaultValue="Acme" />
        </FormField>
        <FormField label="Region" description="Where your projects run by default. Closest to you is fastest.">
          <Select
            defaultValue="syd"
            options={[
              { value: "syd", label: "Sydney" },
              { value: "fra", label: "Frankfurt" },
              { value: "iad", label: "Virginia" },
            ]}
          />
        </FormField>
        <Button type="submit" intent="brand" className="w-full">
          Create workspace
        </Button>
      </form>
    </OnboardingFrame>
  ),
};
