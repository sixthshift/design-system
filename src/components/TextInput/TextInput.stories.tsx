import { Label } from "@sixthshift/design-system/label";
import type { Meta, StoryObj } from "@storybook/react";
import { AtSign, Check, Eye, EyeOff, Lock, Mail, Search as SearchIcon } from "lucide-react";
import * as React from "react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { TextInput } from "./TextInput";

const meta: Meta<typeof TextInput> = {
  title: "Components/Forms/TextInput",
  component: TextInput,
  parameters: {
    layout: "centered",
    docs: { subtitle: "A single line of free-form text, with optional icon slots" },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TextInput>;

/**
 * Typing, and a click on the field's padding still lands in the input.
 *
 * Both are hit-testing questions: the icon slots are absolutely positioned over
 * the input, so whether they steal the click is a real-browser answer.
 */
export const TypingPlay: Story = {
  render: () => <TextInput placeholder="Enter text..." iconLeft={<Mail />} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox");

    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await userEvent.keyboard("hello@example.com");
    await expect(input).toHaveValue("hello@example.com");
  },
};

export const Default: Story = {
  args: {
    placeholder: "Enter text...",
  },
};

export const WithValue: Story = {
  args: {
    defaultValue: "Hello world",
    "aria-label": "Example text",
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "Disabled input",
    disabled: true,
  },
};

export const WithLabel: Story = {
  render: () => (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <Label htmlFor="email">Email</Label>
      <TextInput type="email" id="email" placeholder="Email" />
    </div>
  ),
};

export const Password: Story = {
  args: {
    type: "password",
    placeholder: "Enter password",
  },
};

export const NumberInput: Story = {
  args: {
    type: "number",
    placeholder: "0",
  },
};

export const DateInput: Story = {
  args: {
    type: "date",
    "aria-label": "Date",
  },
};

export const Time: Story = {
  args: {
    type: "time",
    "aria-label": "Time",
  },
};

export const File: Story = {
  args: {
    type: "file",
    "aria-label": "File",
  },
};

export const Search: Story = {
  args: {
    type: "search",
    placeholder: "Search...",
  },
};

export const AllTypes: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <TextInput type="text" placeholder="Text" />
      <TextInput type="email" placeholder="Email" />
      <TextInput type="password" placeholder="Password" />
      <TextInput type="number" placeholder="Number" />
      <TextInput type="search" placeholder="Search" />
      <TextInput type="date" aria-label="Date" />
      <TextInput type="time" aria-label="Time" />
      <TextInput type="file" aria-label="File" />
    </div>
  ),
};

export const WithIconLeft: Story = {
  args: {
    iconLeft: <SearchIcon />,
    placeholder: "Search...",
  },
};

export const WithIconRight: Story = {
  args: {
    iconRight: <Check />,
    placeholder: "Username",
  },
};

export const WithBothIcons: Story = {
  args: {
    iconLeft: <Mail />,
    iconRight: <Check />,
    placeholder: "Email",
  },
};

export const PasswordWithToggle: Story = {
  render: () => {
    const [show, setShow] = React.useState(false);
    return (
      <TextInput
        type={show ? "text" : "password"}
        iconLeft={<Lock />}
        iconRight={
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff /> : <Eye />}
          </button>
        }
        placeholder="Password"
      />
    );
  },
};

export const IconExamples: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <TextInput iconLeft={<SearchIcon />} placeholder="Search..." />
      <TextInput iconLeft={<Mail />} placeholder="Email" />
      <TextInput iconLeft={<AtSign />} placeholder="Username" />
      <TextInput iconLeft={<Lock />} type="password" placeholder="Password" />
      <TextInput iconLeft={<Mail />} iconRight={<Check />} placeholder="Validated" />
    </div>
  ),
};

/** `size` sets height and type size, matching Button's `sm`/`md`/`lg`. */
export const AllSizes: Story = {
  render: () => (
    <div className="grid w-80 grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-3 text-sm [&>span]:text-fg-subtle">
      <span>Small</span>
      <TextInput aria-label="Small" size="sm" placeholder="Reference" />
      <span>Medium</span>
      <TextInput aria-label="Medium" placeholder="Reference" />
      <span>Large</span>
      <TextInput aria-label="Large" size="lg" placeholder="Reference" />
      <span>With icon</span>
      <TextInput aria-label="Small with icon" size="sm" iconLeft={<SearchIcon />} placeholder="Search" />
    </div>
  ),
};

/**
 * Invalid is what `FormField` sets on danger feedback (`aria-invalid`).
 * Read-only sits on the subtle surface with no shadow; disabled fades.
 */
export const AllStates: Story = {
  render: () => (
    <div className="grid w-80 grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-3 text-sm [&>span]:text-fg-subtle">
      <span>Resting</span>
      <TextInput aria-label="Resting" defaultValue="ada@example.com" />
      <span>Invalid</span>
      <TextInput aria-label="Invalid" defaultValue="ada@example" aria-invalid />
      <span>Read-only</span>
      <TextInput aria-label="Read-only" defaultValue="ada@example.com" readOnly />
      <span>Disabled</span>
      <TextInput aria-label="Disabled" defaultValue="ada@example.com" disabled />
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("text-input");
