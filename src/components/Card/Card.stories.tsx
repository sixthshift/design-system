import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Card } from ".";

const meta: Meta<typeof Card> = {
  title: "Components/Layout & text/Card",
  component: Card,
  parameters: {
    layout: "centered",
    docs: { subtitle: "A bordered container, optionally clickable" },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Card>;

/**
 * A card with `onClick` becomes a real button — focusable, and activated by
 * `Enter` as well as a click.
 */
export const ClickablePlay: Story = {
  render: function ClickablePlayStory() {
    const [opened, setOpened] = useState(0);
    return (
      <Card className="w-87.5" title="Card Title" onClick={() => setOpened((n) => n + 1)}>
        <p className="text-fg-subtle text-sm">Opened {opened} times</p>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("button");

    await userEvent.click(card);
    await expect(canvas.getByText("Opened 1 times")).toBeInTheDocument();

    card.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Opened 2 times")).toBeInTheDocument();
  },
};

export const Default: Story = {
  render: () => (
    <Card className="w-87.5" title="Card Title">
      <p className="text-fg-subtle text-sm">Card description goes here.</p>
      <p className="mt-4">Card content goes here.</p>
    </Card>
  ),
};

/**
 * `size` is a density axis, not a padding setting: it moves padding, header
 * spacing and corner radius together. `md` (16px) is the default — the two
 * steps below it are for surfaces that repeat dozens of times, the two above
 * for surfaces that are the page.
 */
export const AllSizes: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-4">
      <Card size="xs" title="Extra Small">
        <p className="text-fg-subtle text-sm">Dense data — table rows, compact tiles.</p>
      </Card>
      <Card size="sm" title="Small">
        <p className="text-fg-subtle text-sm">List rows and secondary cards.</p>
      </Card>
      <Card size="md" title="Medium">
        <p className="text-fg-subtle text-sm">A standalone content card. The default.</p>
      </Card>
      <Card size="lg" title="Large">
        <p className="text-fg-subtle text-sm">Primary and feature cards — a main panel, a form.</p>
      </Card>
      <Card size="xl" title="Extra Large">
        <p className="text-fg-subtle text-sm">Hero, empty-state and marketing surfaces.</p>
      </Card>
    </div>
  ),
};

export const WithHeaderAction: Story = {
  render: () => (
    <Card className="w-87.5" title="Card Title" headerAction={<Button size="sm">Action</Button>}>
      <p>Card content goes here.</p>
    </Card>
  ),
};

export const SimpleContent: Story = {
  render: () => (
    <Card className="w-87.5">
      <p>Just content, no title needed.</p>
    </Card>
  ),
};

export const BillCard: Story = {
  render: () => (
    <Card className="w-87.5" title="Electric Bill" headerAction={<Badge intent="warning">Due Soon</Badge>}>
      <div className="font-bold text-2xl">$142.50</div>
      <p className="text-fg-subtle text-xs">Due December 20, 2025</p>
      <div className="mt-4 flex justify-between">
        <Button variant="outline" size="sm">
          View Details
        </Button>
        <Button size="sm" intent="success">
          Mark Paid
        </Button>
      </div>
    </Card>
  ),
};

export const StatsCard: Story = {
  render: () => (
    <Card className="w-50">
      <p className="text-fg-subtle text-sm">Total Revenue</p>
      <h3 className="font-semibold text-3xl">$45,231.89</h3>
      <p className="mt-2 text-fg-subtle text-xs">
        <span className="text-fg-success">+20.1%</span> from last month
      </p>
    </Card>
  ),
};

export const CardGrid: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      <Card>
        <p className="text-fg-subtle text-sm">Tasks</p>
        <h3 className="font-semibold text-2xl">12</h3>
        <p className="mt-1 text-fg-subtle text-xs">3 due today</p>
      </Card>
      <Card>
        <p className="text-fg-subtle text-sm">Events</p>
        <h3 className="font-semibold text-2xl">4</h3>
        <p className="mt-1 text-fg-subtle text-xs">This week</p>
      </Card>
      <Card>
        <p className="text-fg-subtle text-sm">Bills</p>
        <h3 className="font-semibold text-2xl">$892</h3>
        <p className="mt-1 text-fg-subtle text-xs">Due this month</p>
      </Card>
      <Card>
        <p className="text-fg-subtle text-sm">Contacts</p>
        <h3 className="font-semibold text-2xl">248</h3>
        <p className="mt-1 text-fg-subtle text-xs">5 new this week</p>
      </Card>
    </div>
  ),
};

export const CustomTitle: Story = {
  render: () => (
    <Card
      className="w-87.5"
      title={
        <div className="flex items-center gap-2">
          <span className="text-lg">Custom Title</span>
          <Badge>New</Badge>
        </div>
      }
    >
      <p>When you need more control over the title, pass a ReactNode.</p>
    </Card>
  ),
};

export const InlineContent: Story = {
  render: () => (
    <Card className="flex items-center gap-2 px-4 py-3">
      <div className="h-2 w-2 rounded-full bg-fg-success" />
      <span>Inline content works without flex-col interference</span>
    </Card>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Card className="w-87.5" title="Clickable Card" onClick={() => alert("Card clicked!")}>
      <p className="text-fg-subtle text-sm">Hover to see the border highlight. Click or press Enter/Space to activate.</p>
    </Card>
  ),
};

export const InteractiveGrid: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      {["Tasks", "Events", "Bills", "Contacts"].map((label) => (
        <Card key={label} onClick={() => alert(label)}>
          <p className="text-fg-subtle text-sm">{label}</p>
          <h3 className="font-semibold text-2xl">12</h3>
        </Card>
      ))}
    </div>
  ),
};

/**
 * `variant="elevated"` adds a shadow, for a grey page: tonal contrast and the
 * shadow together lift the card off the Base tier. On a white page, leave the
 * variant off — a shadow on white-on-white reads as an accident.
 */
export const Elevated: Story = {
  render: () => (
    <div className="grid w-150 grid-cols-2 gap-4 bg-bg-subtle p-6">
      <Card title="Flat">
        <p className="text-fg-subtle text-sm">No variant: a border, no shadow.</p>
      </Card>
      <Card variant="elevated" title="Elevated">
        <p className="text-fg-subtle text-sm">A border and a shadow.</p>
      </Card>
    </div>
  ),
};

/**
 * `variant="placeholder"` is an empty slot: where a card will go, or an "add"
 * tile with `onClick`. Dashed border, no fill — it reads as a gap
 * in the page, not a surface.
 */
export const Placeholder: Story = {
  render: () => (
    <div className="grid w-150 grid-cols-3 gap-4">
      <Card title="Groceries">
        <p className="text-fg-subtle text-sm">12 items</p>
      </Card>
      <Card variant="placeholder" className="flex items-center justify-center">
        <p className="text-fg-subtle text-sm">No list yet</p>
      </Card>
      <Card variant="placeholder" className="flex items-center justify-center" onClick={() => {}}>
        <p className="text-fg-subtle text-sm">+ Add a list</p>
      </Card>
    </div>
  ),
};

/** The placeholder at every density step; the dashed line follows each radius. */
export const PlaceholderSizes: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-3">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <Card key={size} variant="placeholder" size={size}>
          <p className="text-fg-subtle text-sm">{size}</p>
        </Card>
      ))}
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("card");
