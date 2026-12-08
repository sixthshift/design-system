import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Display } from "@sixthshift/design-system/display";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { Check } from "lucide-react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Pricing/Two tiers",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const PRO = ["Unlimited projects", "Custom domains", "Team roles", "Priority support"];

/**
 * **Use when** there is a free plan and one paid plan: most small products.
 * No grid of three, no comparison: what you have, and what Pro adds.
 *
 * - The paid card carries the brand; the free card is quiet and says it's
 *   the current one.
 * - List only what Pro **adds**, not everything it includes.
 */
export const TwoTiers: StoryObj = {
  name: "Two tiers",
  render: () => (
    <AppFrame>
      <div className="flex max-w-3xl flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Heading>Upgrade to Pro</Heading>
          <Muted>Everything in Free, and the things teams need.</Muted>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <Card
            title="Free"
            headerAction={
              <Badge intent="neutral" variant="soft">
                Current plan
              </Badge>
            }
          >
            <div className="flex flex-col gap-4">
              <Display className="text-3xl">$0</Display>
              <Muted>One project, preview deploys, community support.</Muted>
            </div>
          </Card>
          <Card title="Pro" variant="elevated" className="border-border-brand">
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline gap-1">
                <Display className="text-3xl">$12</Display>
                <Muted>per month</Muted>
              </div>
              <ul className="flex flex-col gap-2 text-sm">
                {PRO.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check aria-hidden className="size-4 shrink-0 text-fg-success" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button intent="brand" className="w-full">
                Upgrade to Pro
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </AppFrame>
  ),
};
