import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { BarChart } from "./BarChart";

const meta: Meta<typeof BarChart> = {
  title: "Components/Charts/BarChart",
  component: BarChart,
  parameters: {
    layout: "padded",
    docs: { subtitle: "Horizontal bar chart built from styled divs, not SVG" },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof BarChart>;

/**
 * Bar widths are proportional to their values — a percentage inside a flexed
 * track, so the proportion only becomes real once laid out.
 */
export const GeometryPlay: Story = {
  render: () => (
    <div className="w-80">
      <BarChart
        data={[
          { label: "Big", value: 20 },
          { label: "Small", value: 5 },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const width = (label: string) => {
      const row = canvas.getByText(label).parentElement!;
      // The fill, not the track: the tracks are all the same width, which is
      // what made the first draft of this assertion pass vacuously.
      const fill = row.querySelector<HTMLElement>('div[style*="width"]')!;
      return fill.getBoundingClientRect().width;
    };

    const big = width("Big");
    const small = width("Small");
    await expect(big).toBeGreaterThan(0);
    // 20 against 5, so roughly four times — generous bounds, since padding and
    // rounding are the browser's business.
    await expect(big).toBeGreaterThan(small * 2);
  },
};

export const Default: Story = {
  args: {
    data: [
      { label: "Documents", value: 12 },
      { label: "Projects", value: 14 },
      { label: "Events", value: 6 },
      { label: "Comments", value: 4 },
      { label: "Members", value: 2 },
    ],
  },
};

/** Bars coloured by what they mean, not by colour name. */
export const WithIntents: Story = {
  args: {
    data: [
      { label: "Completed", value: 23, intent: "success" },
      { label: "In Progress", value: 8, intent: "warning" },
      { label: "Overdue", value: 3, intent: "danger" },
    ],
  },
};

export const NoValues: Story = {
  args: {
    data: [
      { label: "Mon", value: 5 },
      { label: "Tue", value: 8 },
      { label: "Wed", value: 3 },
      { label: "Thu", value: 12 },
      { label: "Fri", value: 7 },
    ],
    showValues: false,
  },
};

export const CustomFormat: Story = {
  args: {
    data: [
      { label: "Sleep", value: 7.5 },
      { label: "Exercise", value: 1.2 },
      { label: "Reading", value: 2.0 },
      { label: "Cooking", value: 0.8 },
    ],
    formatValue: (v: number) => `${v}h`,
    maxValue: 10,
  },
};

export const ThinBars: Story = {
  args: {
    data: [
      { label: "Q1", value: 45 },
      { label: "Q2", value: 62 },
      { label: "Q3", value: 38 },
      { label: "Q4", value: 71 },
    ],
    barHeight: 16,
  },
};

export const SingleItem: Story = {
  args: {
    data: [{ label: "Progress", value: 73, intent: "brand" }],
    maxValue: 100,
    formatValue: (v: number) => `${v}%`,
    barHeight: 32,
  },
};

export const ActivityBreakdown: Story = {
  args: {
    data: [
      { label: "Monday", value: 14 },
      { label: "Tuesday", value: 11 },
      { label: "Wednesday", value: 18 },
      { label: "Thursday", value: 9 },
      { label: "Friday", value: 15 },
      { label: "Saturday", value: 4 },
      { label: "Sunday", value: 2 },
    ],
  },
};

export const ComponentTokens = componentTokensStory("bar-chart", "bar-chart-bar");
