import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { TagInput } from "./TagInput";

const meta: Meta<typeof TagInput> = {
  title: "Components/Forms/TagInput",
  component: TagInput,
  parameters: {
    layout: "centered",
    docs: { subtitle: "A controlled token field for tags, rendered as removable TagChips" },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TagInput>;

/**
 * `TagInput` is controlled, so every story owns the value. The `id` prop exists
 * so the field can be labelled the ordinary way — once tags are present the
 * placeholder is dropped, and a placeholder was the only accessible name the
 * field had.
 */
const TagInputDemo = ({ initial = [] as string[] }) => {
  const [tags, setTags] = useState(initial);
  return (
    <div className="w-80 space-y-2">
      <label htmlFor="tags" className="font-medium text-sm">
        Tags
      </label>
      <TagInput id="tags" value={tags} onValueChange={setTags} />
    </div>
  );
};

export const Default: Story = {
  render: () => <TagInputDemo />,
};

export const WithTags: Story = {
  render: () => <TagInputDemo initial={["urgent", "project:website"]} />,
};

export const CommitsOnEnter: Story = {
  render: () => <TagInputDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Tags");

    await userEvent.type(field, "urgent{Enter}");
    await expect(canvas.getByRole("button", { name: "Remove urgent" })).toBeInTheDocument();

    // Backspace on an empty field removes the last tag, so the whole keyboard
    // path — commit and undo — is exercised where axe can see the result.
    await userEvent.type(field, "{Backspace}");
    await expect(canvas.queryByRole("button", { name: "Remove urgent" })).not.toBeInTheDocument();
  },
};

const noop = () => {};

/** `size` sets the minimum height and type size, matching Button's `sm`/`md`/`lg`; the box grows as tags wrap. */
export const AllSizes: Story = {
  render: () => (
    <div className="grid w-80 grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-3 text-sm [&>span]:text-fg-subtle">
      <span>Small</span>
      <TagInput aria-label="Small" size="sm" value={["urgent"]} onValueChange={noop} />
      <span>Medium</span>
      <TagInput aria-label="Medium" value={["urgent"]} onValueChange={noop} />
      <span>Large</span>
      <TagInput aria-label="Large" size="lg" value={["urgent"]} onValueChange={noop} />
    </div>
  ),
};

/** Invalid is what `FormField` sets on danger feedback; TagInput forwards it to its text input. */
export const AllStates: Story = {
  render: () => (
    <div className="grid w-80 grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-3 text-sm [&>span]:text-fg-subtle">
      <span>Resting</span>
      <TagInput aria-label="Resting" value={["urgent"]} onValueChange={noop} />
      <span>Invalid</span>
      <TagInput aria-label="Invalid" value={[]} onValueChange={noop} aria-invalid />
    </div>
  ),
};

/** `tagShape` passes a `TagChip` `shape` on to the tags; the field's own corners stay. */
export const PillTags: Story = {
  render: () => (
    <div className="w-80">
      <TagInput aria-label="Tags" tagShape="pill" value={["urgent", "project:website"]} onValueChange={noop} />
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("tag-input");
