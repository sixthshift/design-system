import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Timestamp } from "@sixthshift/design-system/timestamp";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { DataListItem } from "./components/DataListItem";
import { DataList } from "./DataList";

const meta: Meta<typeof DataList> = {
  title: "Components/Data display/DataList",
  component: DataList,
  subcomponents: { DataListItem },
  parameters: {
    layout: "centered",
    docs: { subtitle: "Read-only label/value pairs: details, metadata, account settings" },
  },
  tags: ["autodocs"],
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"] },
    size: { control: "select", options: ["sm", "md"] },
    dividers: { control: "boolean" },
  },
  args: { orientation: "horizontal", size: "md", dividers: false },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof DataList>;

const deploymentFacts: Story["render"] = (args) => (
  <DataList {...args}>
    <DataListItem label="Region">ap-southeast-2</DataListItem>
    <DataListItem label="Build" mono>
      9f3c2a1
    </DataListItem>
    <DataListItem label="Last deployed by">Mei Tanaka</DataListItem>
  </DataList>
);

/**
 * Every label shares one column, sized to the longest label, and each value
 * sits on its label's line. Both are layout facts only a browser resolves.
 */
export const Default: Story = {
  render: deploymentFacts,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const values = ["ap-southeast-2", "9f3c2a1", "Mei Tanaka"].map((text) => canvas.getByText(text).getBoundingClientRect());
    // The text, not the `<dt>`: the cell's padding is the gap being checked.
    const range = document.createRange();
    range.selectNodeContents(canvas.getByText("Last deployed by"));
    const longest = range.getBoundingClientRect();
    for (const value of values) {
      await expect(value.left).toBeCloseTo(values[0]!.left, 0);
      await expect(value.left).toBeGreaterThan(longest.right + 8);
    }
    const region = canvas.getByText("Region").getBoundingClientRect();
    await expect(Math.abs(region.bottom - values[0]!.bottom)).toBeLessThan(2);
  },
};

/** Label above value. Horizontal lists collapse to this under the `narrow` variant. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <DataList {...args}>
      <DataListItem label="Region">ap-southeast-2</DataListItem>
      <DataListItem label="Build" mono>
        9f3c2a1
      </DataListItem>
    </DataList>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const label = canvas.getByText("Region").getBoundingClientRect();
    const value = canvas.getByText("ap-southeast-2").getBoundingClientRect();
    await expect(value.top).toBeGreaterThanOrEqual(label.bottom);
    await expect(value.left).toBeCloseTo(label.left, 0);
  },
};

/** `md` for Read density (detail pages, sheets); `sm` for Scan and Browse. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-8">
      {(["md", "sm"] as const).map((size) => (
        <DataList key={size} {...args} size={size}>
          <DataListItem label="Size">{size}</DataListItem>
          <DataListItem label="Region">ap-southeast-2</DataListItem>
          <DataListItem label="Build" mono>
            9f3c2a1
          </DataListItem>
        </DataList>
      ))}
    </div>
  ),
};

export const Dividers: Story = {
  args: { dividers: true },
  render: deploymentFacts,
};

/** A settings list: each row carries its own action, and the actions line up at the right. */
export const WithActions: Story = {
  args: { dividers: true },
  render: (args) => (
    <DataList {...args}>
      <DataListItem
        label="Email"
        action={
          <Button inline intent="brand">
            Change
          </Button>
        }
      >
        mei@example.com
      </DataListItem>
      <DataListItem
        label="Password"
        action={
          <Button inline intent="brand">
            Change
          </Button>
        }
      >
        Last changed 3 months ago
      </DataListItem>
      <DataListItem
        label="Two-factor"
        action={
          <Button inline intent="brand">
            Enable
          </Button>
        }
      >
        <Badge intent="warning" variant="soft">
          Off
        </Badge>
      </DataListItem>
      <DataListItem label="Workspace ID" mono copyable>
        ws_8c41f0
      </DataListItem>
    </DataList>
  ),
};

/** The label stays on the value's first line whatever the value is. */
export const RichValues: Story = {
  args: { dividers: true },
  render: (args) => (
    <DataList {...args}>
      <DataListItem label="Status">
        <Badge intent="success" variant="soft">
          Live
        </Badge>
      </DataListItem>
      <DataListItem label="Repository">
        <a href="#repository" className="text-fg-brand underline underline-offset-4">
          sixthshift/api
        </a>
      </DataListItem>
      <DataListItem label="Deployed">
        <Timestamp>12 Mar 2026, 10:30</Timestamp>
      </DataListItem>
      <DataListItem label="Notes">The rollout paused at 40% for a health check, then resumed once error rates settled back under the threshold.</DataListItem>
    </DataList>
  ),
};

/** A missing value is an em dash, read as "Not set". */
export const EmptyValues: Story = {
  render: (args) => (
    <DataList {...args}>
      <DataListItem label="Phone">{null}</DataListItem>
      <DataListItem label="Company">{""}</DataListItem>
      <DataListItem label="Email">mei@example.com</DataListItem>
    </DataList>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText("Not set")).toHaveLength(2);
  },
};

/**
 * The copy button is hidden until the row is hovered or something in it has
 * keyboard focus, but it is always in the tab order.
 */
export const Copyable: Story = {
  render: (args) => (
    <DataList {...args}>
      <DataListItem label="Build" mono copyable>
        9f3c2a1
      </DataListItem>
      <DataListItem label="API key" mono copyable>
        sk_live_51Hc2xR
      </DataListItem>
    </DataList>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Copy Build" });
    await expect(getComputedStyle(button).opacity).toBe("0");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).opacity).toBe("1");
  },
};

/** Values wrap inside their column and never truncate: `mono` breaks anywhere, prose at word edges first. */
export const LongValues: Story = {
  render: (args) => (
    <DataList {...args}>
      <DataListItem label="Callback URL" mono copyable>
        https://auth.example.com/oauth2/callback?client_id=abcdef1234567890&redirect_uri=https%3A%2F%2Fapp.example.com%2Fsettings
      </DataListItem>
      <DataListItem label="OAuth subject" mono>
        abcdef1234567890-very-long-identifier-that-must-wrap-not-overflow.apps.googleusercontent.com
      </DataListItem>
      <DataListItem label="Display name">
        Wolfeschlegelsteinhausenbergerdorffvoralternwarengewissenhaftschaferswessenschafewarenwohlgepflegeundsorgfaltigkeitbeschutzen
      </DataListItem>
    </DataList>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector("dl")!.getBoundingClientRect();
    for (const dd of canvasElement.querySelectorAll("dd")) {
      await expect(dd.getBoundingClientRect().right).toBeLessThanOrEqual(list.right + 0.5);
    }
  },
};

export const ComponentTokens = componentTokensStory("data-list");
