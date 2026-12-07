import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Accordion } from "./Accordion";
import { AccordionItem } from "./components/AccordionItem";

const meta: Meta<typeof Accordion> = {
  title: "Components/Layout & text/Accordion",
  component: Accordion,
  subcomponents: { AccordionItem },
  parameters: { layout: "centered", docs: { subtitle: "Sections that open and close" } },
  tags: ["autodocs"],
  args: { exclusive: false },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Accordion>;

const questions: Story["render"] = (args) => (
  <Accordion {...args}>
    <AccordionItem title="How do I roll back a deploy?" defaultOpen>
      Open the deployment and choose Roll back. Traffic moves to the previous build within a minute.
    </AccordionItem>
    <AccordionItem title="Who can approve production deploys?">Owners and admins, plus anyone an owner adds to the approvers list.</AccordionItem>
    <AccordionItem title="Are preview environments billed?">Previews are free for the first 100 build minutes each month.</AccordionItem>
  </Accordion>
);

export const Default: Story = { render: questions };

/** One open at a time: opening a section closes the one that was open. */
export const Exclusive: Story = {
  render: questions,
  args: { exclusive: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Who can approve production deploys?"));
    const [first, second] = canvasElement.querySelectorAll("details");
    await expect(second).toHaveAttribute("open");
    await expect(first).not.toHaveAttribute("open");
  },
};

export const ComponentTokens = componentTokensStory("accordion-item");
