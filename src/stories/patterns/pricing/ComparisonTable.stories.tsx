import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { AppFrame } from "../AppFrame";
import { ComparisonTable, PLANS, priceOf } from "./fixtures";

const meta = {
  title: "Patterns/Pricing/Comparison table",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** plans differ in many specific features and the buyer is
 * checking for one (single sign-on, an audit log): technical products,
 * enterprise sales. The table leads; each column's price and button sit in
 * a summary row above it.
 *
 * - Plans as columns, features as rows, the same order as the plan cards.
 * - A tick or a dash, or the actual limit ("Unlimited", "1"). Never a tick
 *   that needs a footnote.
 */
export const ComparisonTableStory: StoryObj = {
  name: "Comparison table",
  render: () => (
    <AppFrame>
      <div className="flex max-w-5xl flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Heading>Compare plans</Heading>
          <Muted>Every feature, side by side. Prices per seat per month, billed yearly.</Muted>
        </div>
        <Card>
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,1fr))] gap-4">
              <span />
              {PLANS.map((plan) => {
                const price = priceOf(plan, true);
                return (
                  <div key={plan.id} className="flex flex-col items-center gap-2 text-center">
                    <span className="font-medium">{plan.name}</span>
                    <span className="font-semibold text-xl tabular-nums">{price === null ? "Custom" : `$${price}`}</span>
                    <Button size="sm" intent={plan.popular ? "brand" : "neutral"} variant={plan.popular ? "solid" : "outline"} disabled={plan.current}>
                      {plan.current ? "Current" : price === null ? "Contact" : "Upgrade"}
                    </Button>
                  </div>
                );
              })}
            </div>
            <ComparisonTable />
          </div>
        </Card>
      </div>
    </AppFrame>
  ),
};
