import { FormField } from "@sixthshift/design-system/form-field";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Slider } from "./Slider";

const meta: Meta<typeof Slider> = {
  title: "Components/Forms/Slider",
  component: Slider,
  parameters: { layout: "centered", docs: { subtitle: "Pick a number from a range by dragging" } },
  tags: ["autodocs"],
  args: { min: 0, max: 100, step: 1, defaultValue: 40, "aria-label": "Volume" },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Slider>;

export const Default: Story = {};

/** In a FormField for its label, with the number shown beside it. */
export const WithLabelAndValue: Story = {
  render: () => {
    const [days, setDays] = useState(30);
    return (
      <FormField label="Keep logs for" description={`${days} days`}>
        <Slider min={1} max={90} value={days} onValueChange={setDays} />
      </FormField>
    );
  },
};

/** Empty, part-way, full and disabled. */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Slider aria-label="Empty" defaultValue={0} />
      <Slider aria-label="Part-way" defaultValue={60} />
      <Slider aria-label="Full" defaultValue={100} />
      <Slider aria-label="Disabled" defaultValue={30} disabled />
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("slider");
