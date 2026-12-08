import { Button } from "@sixthshift/design-system/button";
import { CheckboxGroup } from "@sixthshift/design-system/checkbox-group";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { Steps } from "@sixthshift/design-system/steps";
import { TagInput } from "@sixthshift/design-system/tag-input";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { PartyPopper } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Brand } from "../auth/AuthLayout";

const meta = {
  title: "Patterns/Onboarding/Step wizard",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const STEPS = [
  { label: "Workspace", description: "Name it" },
  { label: "Use", description: "What for" },
  { label: "Team", description: "Invite people" },
];

/**
 * **Use for** the first minutes after sign-up: the few answers the product
 * needs before it is useful. A focused screen with no app navigation, because
 * there is nowhere else to go yet.
 *
 * - **Three or four steps**, shown with Steps so people know how far there
 *   is to go. Ask only what changes what they see next.
 * - **Every step skippable** except the one the product can't work without
 *   (here, the workspace name). Skip is in the top bar, always reachable.
 * - **Back and Continue** in the same place on every step; Continue is the
 *   one brand button on the screen.
 * - **Finish on a done screen** that says what's ready and gives one next
 *   step, not a tour.
 */
export const StepWizard: StoryObj = {
  name: "Step wizard",
  render: () => {
    const [step, setStep] = useState(0);
    const [workspace, setWorkspace] = useState("Acme");
    const [uses, setUses] = useState<string[]>(["websites"]);
    const [invites, setInvites] = useState<string[]>([]);
    const done = step === STEPS.length;
    const slug =
      workspace
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-") || "your-workspace";

    return (
      <main className="flex min-h-screen flex-col bg-bg-subtle text-fg-normal">
        <header className="flex h-14 items-center justify-between border-border-normal border-b bg-bg-surface px-4">
          <Brand />
          {!done && (
            <Button variant="ghost" intent="neutral" size="sm" onClick={() => setStep(STEPS.length)}>
              Skip setup
            </Button>
          )}
        </header>
        <div className="flex flex-1 items-start justify-center p-6 sm:p-10">
          <div className="flex w-full max-w-xl flex-col gap-8">
            {!done && <Steps steps={STEPS} current={step} aria-label="Setup progress" />}
            <div className="flex flex-col gap-6 rounded-xl border border-border-normal bg-bg-surface p-6 shadow-sm sm:p-8">
              {step === 0 && (
                <>
                  <div className="flex flex-col gap-1">
                    <Heading>Name your workspace</Heading>
                    <Muted>It's where your projects and team live. You can rename it later.</Muted>
                  </div>
                  <FormField label="Workspace name" description={`acme.cloud/${slug}`}>
                    <TextInput value={workspace} onChange={(e) => setWorkspace(e.target.value)} />
                  </FormField>
                </>
              )}
              {step === 1 && (
                <>
                  <div className="flex flex-col gap-1">
                    <Heading>What will you use it for?</Heading>
                    <Muted>Pick any. We'll set up examples to match.</Muted>
                  </div>
                  <CheckboxGroup
                    appearance="separate"
                    aria-label="Uses"
                    value={uses}
                    onValueChange={setUses}
                    options={[
                      { value: "websites", label: "Websites" },
                      { value: "apis", label: "APIs" },
                      { value: "jobs", label: "Scheduled jobs" },
                      { value: "docs", label: "Docs" },
                    ]}
                  />
                </>
              )}
              {step === 2 && (
                <>
                  <div className="flex flex-col gap-1">
                    <Heading>Invite your team</Heading>
                    <Muted>They'll get an email to join. You can do this later from Team.</Muted>
                  </div>
                  <FormField label="Email addresses" description="Press Enter after each one.">
                    <TagInput value={invites} onValueChange={setInvites} placeholder="name@company.com" />
                  </FormField>
                </>
              )}
              {done && (
                <div className="flex flex-col items-center gap-4 py-4 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-bg-success-subtle text-fg-on-success-subtle">
                    <PartyPopper aria-hidden className="size-6" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <Heading>{workspace || "Your workspace"} is ready</Heading>
                    <Muted>
                      {invites.length > 0 ? `${invites.length} invite${invites.length === 1 ? "" : "s"} sent. ` : ""}Deploy your first project to see it live.
                    </Muted>
                  </div>
                  <Button intent="brand">Deploy a project</Button>
                </div>
              )}
              {!done && (
                <div className="flex justify-between gap-3">
                  <Button variant="ghost" intent="neutral" onClick={() => setStep(step - 1)} disabled={step === 0}>
                    Back
                  </Button>
                  <Button intent="brand" onClick={() => setStep(step + 1)} disabled={step === 0 && workspace.trim() === ""}>
                    {step === STEPS.length - 1 ? "Finish" : "Continue"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await userEvent.click(canvas.getByRole("button", { name: "Finish" }));
    await expect(await canvas.findByRole("heading", { name: "Acme is ready" })).toBeInTheDocument();
  },
};
