import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Components/Navigation/Pagination",
  component: Pagination,
  parameters: { layout: "centered", docs: { subtitle: "Move through a long list one page at a time" } },
  tags: ["autodocs"],
  argTypes: { size: { control: "select", options: ["sm", "md"] } },
  args: { pageCount: 12, defaultPage: 5, siblingCount: 1, size: "md" },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByRole("button", { name: "Page 6" })).toHaveAttribute("aria-current", "page");
  },
};

/** The first page, the middle and the last: the gaps move so the control keeps its width. */
export const Positions: Story = {
  render: (args) => (
    <div className="flex flex-col items-center gap-3">
      <Pagination {...args} defaultPage={1} aria-label="First page" />
      <Pagination {...args} defaultPage={6} aria-label="Middle page" />
      <Pagination {...args} defaultPage={12} aria-label="Last page" />
      <Pagination {...args} pageCount={4} defaultPage={2} aria-label="Few pages" />
    </div>
  ),
};

export const Small: Story = { args: { size: "sm" } };

/** Each page has its own URL: the controls are links, which work before JavaScript loads. */
export const AsLinks: Story = { args: { getHref: (page: number) => `#page-${page}` } };

export const ComponentTokens = componentTokensStory("pagination");
