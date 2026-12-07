import type { Meta, StoryObj } from "@storybook/react";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Skeleton } from "./Skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Components/Feedback/Skeleton",
  component: Skeleton,
  parameters: { layout: "centered", docs: { subtitle: "A pulsing placeholder in the shape of content that is still loading" } },
  tags: ["autodocs"],
  args: { circle: false, className: "h-4 w-48" },
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {};

/**
 * Skeletons shaped like what is coming: a person row and a short paragraph.
 * The region carries `aria-busy`, since the blocks themselves are hidden from
 * screen readers.
 */
export const Composed: Story = {
  render: () => (
    <section aria-busy="true" aria-label="Members, loading" className="flex w-80 flex-col gap-4">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton circle className="size-8" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3" />
        <Skeleton className="h-3" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </section>
  ),
};

export const ComponentTokens = componentTokensStory("skeleton");
