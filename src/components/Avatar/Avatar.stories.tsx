import type { Meta, StoryObj } from "@storybook/react";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Avatar } from "./Avatar";

/** A tiny inline SVG, so the story needs no network. */
const PICTURE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#7ca0d5"/><circle cx="20" cy="16" r="7" fill="#e6effd"/><rect x="8" y="26" width="24" height="14" rx="7" fill="#e6effd"/></svg>'
  );

const meta: Meta<typeof Avatar> = {
  title: "Components/Data display/Avatar",
  component: Avatar,
  parameters: { layout: "centered", docs: { subtitle: "A person's picture, or their initials" } },
  tags: ["autodocs"],
  argTypes: { size: { control: "select", options: ["sm", "md", "lg"] } },
  args: { name: "Mei Tanaka", size: "md" },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = {};

/** Pictures, initials, and a picture that fails to load falling back to initials, at each size. */
export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} className="flex items-center gap-2">
          <Avatar size={size} name="Mei Tanaka" src={PICTURE} />
          <Avatar size={size} name="Mei Tanaka" />
          <Avatar size={size} name="cher" />
          <Avatar size={size} name="Jordan Lee" src="/missing.png" />
        </div>
      ))}
    </div>
  ),
};

/** Beside the name it stands for, hidden from screen readers so the name isn't read twice. */
export const WithName: Story = {
  render: () => (
    <div className="flex items-center gap-2 text-sm">
      <Avatar name="Mei Tanaka" aria-hidden />
      <span>Mei Tanaka</span>
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("avatar");
