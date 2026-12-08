import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { Display } from "@sixthshift/design-system/display";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { Slider } from "@sixthshift/design-system/slider";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Pricing/Usage-based",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const BASE = 20;
const INCLUDED = 100;
const PER_GB = 0.4;

/**
 * **Use when** the price depends on how much is used: bandwidth, seats,
 * API calls. Let people find their own number instead of reading a rate
 * card.
 *
 * - A Slider for the one thing that moves the price, with its value shown
 *   in words beside the label.
 * - The estimate updates as they drag, broken down so it can be checked.
 * - Say it's an estimate, and what happens past the included amount.
 */
export const UsageBased: StoryObj = {
  name: "Usage-based",
  render: () => {
    const [gb, setGb] = useState(300);
    const extra = Math.max(0, gb - INCLUDED) * PER_GB;
    const total = BASE + extra;
    return (
      <AppFrame>
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="flex flex-col gap-1">
            <Heading>Estimate your bill</Heading>
            <Muted>
              A ${BASE} base with {INCLUDED} GB included, then ${PER_GB.toFixed(2)} per GB.
            </Muted>
          </div>
          <Card>
            <div className="flex flex-col gap-6">
              <FormField label="Monthly bandwidth" description={`${gb} GB`}>
                <Slider min={0} max={2000} step={50} value={gb} onValueChange={setGb} />
              </FormField>
              <DataList dividers>
                <DataListItem label="Base">${BASE.toFixed(2)}</DataListItem>
                <DataListItem label={`Over ${INCLUDED} GB`}>${extra.toFixed(2)}</DataListItem>
              </DataList>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col">
                  <Muted>Estimated per month</Muted>
                  <Display className="text-3xl tabular-nums">${total.toFixed(2)}</Display>
                </div>
                <Button intent="brand">Start with this</Button>
              </div>
            </div>
          </Card>
        </div>
      </AppFrame>
    );
  },
};
