import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import { Select } from "@sixthshift/design-system/select";
import { Steps } from "@sixthshift/design-system/steps";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Forms/Multi-step",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const STEPS = [{ label: "Source" }, { label: "Settings" }, { label: "Review" }];
const REGIONS = { syd: "Sydney", fra: "Frankfurt", iad: "Virginia" } as const;

/**
 * **Use when** a long create flow has parts that depend on each other, or
 * would be overwhelming as one page. Each step is a short form; the last is
 * a review of everything before anything happens.
 *
 * - **Three to five steps**, named for what's in them.
 * - **Back keeps answers.** Nothing typed is lost by going back.
 * - **Review with Edit links** to each step, then one button that does the
 *   thing. Say what it will do ("Create and deploy"), not "Submit".
 */
export const MultiStep: StoryObj = {
  name: "Multi-step",
  render: () => {
    const [step, setStep] = useState(0);
    const [repo, setRepo] = useState("acme/website");
    const [branch, setBranch] = useState("main");
    const [region, setRegion] = useState<keyof typeof REGIONS>("syd");
    const [plan, setPlan] = useState("preview");
    const [done, setDone] = useState(false);
    return (
      <AppFrame current="projects">
        <div className="flex max-w-2xl flex-col gap-6">
          <Heading>Import a repository</Heading>
          <Steps steps={STEPS} current={step} aria-label="Import progress" />
          <Card>
            {done ? (
              <Message intent="success" title="acme-website is deploying.">
                It'll be live in about a minute.
              </Message>
            ) : (
              <div className="flex flex-col gap-5">
                {step === 0 && (
                  <>
                    <FormField label="Repository">
                      <TextInput value={repo} onChange={(e) => setRepo(e.target.value)} />
                    </FormField>
                    <FormField label="Production branch">
                      <TextInput value={branch} onChange={(e) => setBranch(e.target.value)} />
                    </FormField>
                  </>
                )}
                {step === 1 && (
                  <>
                    <FormField label="Region" description="Closest to your users is fastest.">
                      <Select
                        value={region}
                        onValueChange={(next) => setRegion(next as keyof typeof REGIONS)}
                        options={Object.entries(REGIONS).map(([value, label]) => ({ value, label }))}
                      />
                    </FormField>
                    <FormField label="Deploy">
                      <RadioButtonGroup
                        aria-label="Deploy"
                        value={plan}
                        onValueChange={setPlan}
                        options={[
                          { value: "preview", label: "Every branch gets a preview" },
                          { value: "main", label: "Only the production branch" },
                        ]}
                      />
                    </FormField>
                  </>
                )}
                {step === 2 && (
                  <>
                    <Muted>Check everything, then import. You can change all of it later.</Muted>
                    <DataList dividers>
                      <DataListItem label="Repository" action={<EditLink onClick={() => setStep(0)} />}>
                        {repo}
                      </DataListItem>
                      <DataListItem label="Branch" action={<EditLink onClick={() => setStep(0)} />}>
                        {branch}
                      </DataListItem>
                      <DataListItem label="Region" action={<EditLink onClick={() => setStep(1)} />}>
                        {REGIONS[region]}
                      </DataListItem>
                      <DataListItem label="Previews" action={<EditLink onClick={() => setStep(1)} />}>
                        {plan === "preview" ? "Every branch" : "Production only"}
                      </DataListItem>
                    </DataList>
                  </>
                )}
                <div className="flex justify-between gap-2">
                  <Button variant="ghost" intent="neutral" onClick={() => setStep(step - 1)} disabled={step === 0}>
                    Back
                  </Button>
                  {step < STEPS.length - 1 ? (
                    <Button intent="brand" onClick={() => setStep(step + 1)}>
                      Continue
                    </Button>
                  ) : (
                    <Button intent="brand" onClick={() => setDone(true)}>
                      Import and deploy
                    </Button>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
      </AppFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(await canvas.findByText("acme/website")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Import and deploy" }));
    await expect(await canvas.findByText("acme-website is deploying.")).toBeInTheDocument();
  },
};

function EditLink({ onClick }: { onClick: () => void }) {
  return (
    <Button inline intent="brand" onClick={onClick}>
      Edit
    </Button>
  );
}
