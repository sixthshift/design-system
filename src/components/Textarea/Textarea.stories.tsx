import { Label } from "@sixthshift/design-system/label";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Textarea } from "./Textarea";

const meta: Meta<typeof Textarea> = {
  title: "Components/Forms/Textarea",
  component: Textarea,
  parameters: {
    layout: "centered",
    docs: { subtitle: "A multi-line block of free-form text" },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Textarea>;

/**
 * Newlines stay newlines: `Enter` inserts one rather than triggering anything.
 */
export const TypingPlay: Story = {
  render: () => <Textarea placeholder="Type your message here..." />,
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole("textbox");

    await userEvent.click(textarea);
    await userEvent.keyboard("first{Enter}second");
    await expect(textarea).toHaveValue("first\nsecond");
  },
};

export const Default: Story = {
  args: {
    placeholder: "Type your message here...",
  },
};

export const WithValue: Story = {
  args: {
    defaultValue: "This is some default text that spans multiple lines.\n\nIt can contain paragraphs too.",
    "aria-label": "Example text",
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "Disabled textarea",
    disabled: true,
  },
};

export const WithLabel: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="message">Your message</Label>
      <Textarea id="message" placeholder="Type your message here..." />
    </div>
  ),
};

export const WithRows: Story = {
  args: {
    placeholder: "This textarea has 10 rows",
    rows: 10,
  },
};

export const MaxLength: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="bio">Bio (max 200 characters)</Label>
      <Textarea id="bio" placeholder="Tell us about yourself..." maxLength={200} />
      <p className="text-fg-subtle text-sm">Maximum 200 characters</p>
    </div>
  ),
};

/**
 * `autosize` grows the box to fit its content, starting from one row, and
 * disables the manual resize handle. Type past the edge to see it grow.
 */
export const Autosize: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="autosize-example">Notes</Label>
      <Textarea id="autosize-example" autosize rows={1} placeholder="Starts at one row and grows with content" />
    </div>
  ),
};

/** `size` sets type size and vertical padding; height still comes from `rows`. */
export const AllSizes: Story = {
  render: () => (
    <div className="grid w-80 grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-3 text-sm [&>span]:text-fg-subtle">
      <span>Small</span>
      <Textarea aria-label="Small" size="sm" rows={2} placeholder="Notes" />
      <span>Medium</span>
      <Textarea aria-label="Medium" rows={2} placeholder="Notes" />
      <span>Large</span>
      <Textarea aria-label="Large" size="lg" rows={2} placeholder="Notes" />
    </div>
  ),
};

/** Invalid is what `FormField` sets on danger feedback. Read-only sits on the subtle surface; disabled fades. */
export const AllStates: Story = {
  render: () => (
    <div className="grid w-80 grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-3 text-sm [&>span]:text-fg-subtle">
      <span>Resting</span>
      <Textarea aria-label="Resting" rows={2} defaultValue="Leave at the door." />
      <span>Invalid</span>
      <Textarea aria-label="Invalid" rows={2} defaultValue="Leave at the door." aria-invalid />
      <span>Read-only</span>
      <Textarea aria-label="Read-only" rows={2} defaultValue="Leave at the door." readOnly />
      <span>Disabled</span>
      <Textarea aria-label="Disabled" rows={2} defaultValue="Leave at the door." disabled />
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("textarea");
