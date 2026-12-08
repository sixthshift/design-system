import { Accordion, AccordionItem } from "@sixthshift/design-system/accordion";
import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Display } from "@sixthshift/design-system/display";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import type { Meta, StoryObj } from "@storybook/react";
import { Check } from "lucide-react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";
import { ComparisonTable, PLANS, priceOf } from "./fixtures";

const meta = {
  title: "Patterns/Pricing/Plan cards",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** the upgrade page inside the app, where someone already using
 * the product compares plans. The showcase for a theme: one card filled with
 * the brand, the rest quiet.
 *
 * - Three plans, the middle one marked **Most popular** and outlined in the
 *   brand. Mark the plan they are on, with its button disabled.
 * - A **monthly / yearly** switch above the cards, saying what yearly saves.
 *   Prices change in place; nothing else moves.
 * - Each card: name, one line on who it's for, the price, one button, then
 *   what's included. The comparison table under the cards is for the people
 *   who need every detail; most won't scroll that far.
 * - The questions that stop people buying, answered at the end.
 */
export const PlanCards: StoryObj = {
  name: "Plan cards",
  render: () => {
    const [billing, setBilling] = useState("yearly");
    const yearly = billing === "yearly";
    return (
      <AppFrame current="settings">
        <div className="flex max-w-5xl flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Heading>Choose a plan</Heading>
              <Muted>Change or cancel any time.</Muted>
            </div>
            <div className="flex items-center gap-3">
              <RadioButtonGroup
                appearance="segmented"
                orientation="horizontal"
                aria-label="Billing"
                value={billing}
                onValueChange={setBilling}
                options={[
                  { value: "monthly", label: "Monthly" },
                  { value: "yearly", label: "Yearly" },
                ]}
              />
              <Badge intent="success" variant="soft">
                2 months free
              </Badge>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const price = priceOf(plan, yearly);
              return (
                <Card
                  key={plan.id}
                  className={cn(plan.popular && "border-border-brand")}
                  variant={plan.popular ? "elevated" : undefined}
                  title={plan.name}
                  headerAction={
                    plan.popular ? (
                      <Badge intent="brand">Most popular</Badge>
                    ) : plan.current ? (
                      <Badge intent="neutral" variant="soft">
                        Current plan
                      </Badge>
                    ) : undefined
                  }
                >
                  <div className="flex flex-col gap-5">
                    <Muted>{plan.summary}</Muted>
                    <div className="flex items-baseline gap-1">
                      {price === null ? (
                        <Display className="text-3xl">Let's talk</Display>
                      ) : (
                        <>
                          <Display className="text-3xl tabular-nums">${price}</Display>
                          <Muted>per seat / month{yearly && price > 0 ? ", billed yearly" : ""}</Muted>
                        </>
                      )}
                    </div>
                    <Button intent={plan.popular ? "brand" : "neutral"} variant={plan.popular ? "solid" : "outline"} disabled={plan.current} className="w-full">
                      {plan.current ? "Your plan" : price === null ? "Contact sales" : `Upgrade to ${plan.name}`}
                    </Button>
                    <ul className="flex flex-col gap-2 text-sm">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2">
                          <Check aria-hidden className="size-4 shrink-0 text-fg-success" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              );
            })}
          </div>

          <section aria-label="Compare plans" className="flex flex-col gap-3">
            <SectionTitle>Compare plans</SectionTitle>
            <Card>
              <ComparisonTable />
            </Card>
          </section>

          <section aria-label="Questions" className="flex max-w-2xl flex-col gap-3">
            <SectionTitle>Questions</SectionTitle>
            <Accordion exclusive>
              <AccordionItem title="Can I change plans later?">Yes. Upgrades apply at once; downgrades at the end of the billing period.</AccordionItem>
              <AccordionItem title="What counts as a seat?">Anyone who can sign in to the workspace. Viewers are free.</AccordionItem>
              <AccordionItem title="Do you offer refunds?">Within 30 days of a yearly payment, in full.</AccordionItem>
            </Accordion>
          </section>
        </div>
      </AppFrame>
    );
  },
};
