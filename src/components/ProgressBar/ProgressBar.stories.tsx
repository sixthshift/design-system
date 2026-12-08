import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { ProgressBar } from "./ProgressBar";

const meta: Meta<typeof ProgressBar> = {
  title: "Components/Feedback/ProgressBar",
  component: ProgressBar,
  parameters: {
    layout: "centered",
    docs: { subtitle: "A labelled, clamped progress meter" },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

/**
 * The fill is proportional, and the proportion is only real once laid out: the
 * bar is a percentage width inside a flexed track.
 */
export const GeometryPlay: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <ProgressBar completed={2} total={8} label="Quarter" />
      <ProgressBar completed={6} total={8} label="Three quarters" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll<HTMLElement>('[role="progressbar"]');
    await expect(bars).toHaveLength(2);

    const fill = (bar: HTMLElement) => bar.firstElementChild!.getBoundingClientRect().width;
    const quarter = fill(bars[0]!);
    const threeQuarters = fill(bars[1]!);

    await expect(quarter).toBeGreaterThan(0);
    await expect(threeQuarters).toBeGreaterThan(quarter * 2);
  },
};

/** The fill takes its colour family from `intent`; the track is the same in every one. */
export const Intents: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      {(["brand", "neutral", "success", "warning", "danger"] as const).map((intent) => (
        <ProgressBar key={intent} completed={5} total={8} intent={intent} label={`${intent} progress`} />
      ))}
    </div>
  ),
};

export const Default: Story = {
  args: {
    completed: 3,
    total: 8,
  },
};

export const Empty: Story = {
  args: {
    completed: 0,
    total: 8,
  },
};

export const Complete: Story = {
  args: {
    completed: 8,
    total: 8,
  },
};

export const WithoutFraction: Story = {
  args: {
    completed: 5,
    total: 8,
    showFraction: false,
  },
};

export const ZeroTotal: Story = {
  args: {
    completed: 0,
    total: 0,
  },
};

export const Stages: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {[0, 1, 2, 4, 6, 8].map((completed) => (
        <ProgressBar key={completed} completed={completed} total={8} />
      ))}
    </div>
  ),
};

export const InListContext: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {[
        { label: "Morning routine", completed: 4, total: 5 },
        { label: "Weekly review", completed: 1, total: 7 },
        { label: "Reading goal", completed: 12, total: 12 },
      ].map(({ label, completed, total }) => (
        <div key={label} className="flex items-center gap-4">
          <span className="w-32 shrink-0 text-fg-normal text-sm">{label}</span>
          <ProgressBar completed={completed} total={total} />
        </div>
      ))}
    </div>
  ),
};

/**
 * `showLabel` puts the name on screen, for bars that sit together and need
 * telling apart: usage against a plan, capacity, quotas.
 */
export const WithLabel: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <ProgressBar label="Build minutes" showLabel completed={1840} total={3000} />
      <ProgressBar label="Bandwidth (GB), close to the limit" showLabel completed={920} total={1000} intent="warning" />
      <ProgressBar label="Seats" showLabel showFraction={false} completed={4} total={10} />
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("progress-bar");
