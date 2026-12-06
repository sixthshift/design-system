import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { LineChart } from "./LineChart";

const meta: Meta<typeof LineChart> = {
  title: "Components/Charts/LineChart",
  component: LineChart,
  parameters: {
    layout: "padded",
    docs: { subtitle: "Multi-series SVG line chart with grid, axes, and hover tooltips" },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LineChart>;

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const sessionsData = weekdays.map((label, i) => ({
  label,
  value: [5, 8, 3, 12, 7, 2, 9][i]!,
}));

const signupsData = weekdays.map((label, i) => ({
  label,
  value: [3, 4, 2, 5, 4, 1, 3][i]!,
}));

/**
 * Hovering a data point reveals its tooltip.
 *
 * Hover is a pointer event and the tooltip is positioned by Floating UI against
 * a measured rect — neither exists without a real browser. The chart's own
 * geometry is asserted too: the plotted path has to have length.
 */
export const HoverPlay: Story = {
  render: () => <LineChart series={[{ data: sessionsData, name: "Sessions" }]} showTooltip />,
  play: async ({ canvasElement }) => {
    const chart = within(canvasElement).getByRole("img");
    const path = canvasElement.querySelector<SVGPathElement>("path[d]")!;
    await expect(path.getTotalLength()).toBeGreaterThan(0);

    // The tooltip triggers are unfocusable spans laid over each point.
    const trigger = canvasElement.querySelectorAll<HTMLElement>("span")[0];
    if (trigger) {
      await userEvent.hover(trigger);
      const tooltip = await within(document.body).findByRole("tooltip", {}, { timeout: 2000 });
      await expect(tooltip).toBeVisible();
    }
    await expect(chart).toBeVisible();
  },
};

export const Default: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
  },
};

export const MultipleSeries: Story = {
  args: {
    series: [
      { data: sessionsData, name: "Sessions" },
      { data: signupsData, name: "Signups" },
    ],
    height: 240,
  },
};

export const WithArea: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
    fillArea: true,
    height: 200,
  },
};

export const WithValues: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
    showValues: true,
    height: 220,
  },
};

export const Linear: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
    interpolation: "linear",
  },
};

export const StepAfter: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
    interpolation: "stepAfter",
  },
};

export const StepBefore: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
    interpolation: "stepBefore",
  },
};

export const MinimalNoAxes: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
    showAxes: false,
    showGrid: false,
    showLabels: false,
    showDots: false,
    fillArea: true,
    height: 80,
  },
};

const temperatureData = weekdays.map((label, i) => ({
  label,
  value: [18.5, 21.2, 19.8, 23.1, 22.4, 20.0, 17.9][i]!,
}));

export const TemperatureChart: Story = {
  args: {
    series: [{ data: temperatureData, name: "Temperature" }],
    fillArea: true,
    formatValue: (v: number) => `${v}°`,
    height: 200,
  },
};

/** Series coloured by what they mean, not by colour name. */
export const WithIntents: Story = {
  args: {
    series: [
      { data: sessionsData, name: "Sessions", intent: "danger" },
      { data: signupsData, name: "Signups", intent: "success" },
    ],
  },
};

export const WithTooltip: Story = {
  args: {
    series: [{ data: sessionsData, name: "Sessions" }],
    showTooltip: true,
  },
};

export const WithTooltipMultiSeries: Story = {
  args: {
    series: [
      { data: sessionsData, name: "Sessions" },
      { data: signupsData, name: "Signups" },
    ],
    showTooltip: true,
    height: 240,
  },
};

export const WithTooltipCustomFormat: Story = {
  args: {
    series: [{ data: temperatureData, name: "Temperature" }],
    showTooltip: true,
    fillArea: true,
    formatTooltip: (point) => `${point.label}: ${point.value}°C`,
  },
};

// Each series is a segment of the line. Boundary points are shared so segments connect.
// The LineChart positions points by label, so segments land at the correct x position.
export const IntentSegmentedLine: Story = {
  name: "Multi-series line, one intent per segment",
  args: {
    series: [
      {
        intent: "brand",
        data: [
          { label: "06:00", value: 12 },
          { label: "07:00", value: 14 },
          { label: "08:00", value: 15 },
        ],
      },
      {
        intent: "success",
        data: [
          { label: "08:00", value: 15 },
          { label: "09:00", value: 20 },
          { label: "10:00", value: 23 },
          { label: "11:00", value: 25 },
        ],
      },
      {
        intent: "warning",
        data: [
          { label: "11:00", value: 25 },
          { label: "12:00", value: 29 },
          { label: "13:00", value: 32 },
        ],
      },
      {
        intent: "danger",
        data: [
          { label: "13:00", value: 32 },
          { label: "14:00", value: 34 },
          { label: "15:00", value: 33 },
          { label: "16:00", value: 32 },
        ],
      },
      {
        intent: "warning",
        data: [
          { label: "16:00", value: 32 },
          { label: "17:00", value: 27 },
          { label: "18:00", value: 25 },
        ],
      },
      {
        intent: "success",
        data: [
          { label: "18:00", value: 25 },
          { label: "19:00", value: 21 },
          { label: "20:00", value: 18 },
          { label: "21:00", value: 15 },
        ],
      },
      {
        intent: "brand",
        data: [{ label: "21:00", value: 15 }],
      },
    ],
    height: 240,
    showDots: false,
    showTooltip: true,
    formatValue: (v: number) => `${v}°`,
    formatTooltip: (point) => `${point.label}: ${point.value}°`,
  },
};

export const ComponentTokens = componentTokensStory("line-chart", "line-chart-series");
