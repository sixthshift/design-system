import { Button } from "@sixthshift/design-system/button";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { FormField } from "./FormField";

const meta: Meta<typeof FormField> = {
  title: "Components/Forms/FormField",
  component: FormField,
  parameters: {
    layout: "centered",
    docs: { subtitle: "A label, description and validation feedback wrapped around a form control" },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof FormField>;

/**
 * Clicking the label focuses the control it wraps, which is the whole point of
 * the association — and a browser behaviour, not a DOM attribute.
 */
export const LabelAssociationPlay: Story = {
  render: () => (
    <FormField label="Email" description="We will not share it.">
      <TextInput type="email" placeholder="you@example.com" />
    </FormField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Email"));
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

export const Default: Story = {
  args: {
    label: "Email",
  },
  render: (args) => (
    <FormField {...args}>
      <TextInput type="email" placeholder="you@example.com" />
    </FormField>
  ),
};

export const Required: Story = {
  args: {
    label: "Email",
    required: true,
  },
  render: (args) => (
    <FormField {...args}>
      <TextInput type="email" placeholder="you@example.com" />
    </FormField>
  ),
};

export const Optional: Story = {
  args: {
    label: "Phone",
  },
  render: (args) => (
    <FormField {...args}>
      <TextInput type="tel" placeholder="+1 (555) 123-4567" />
    </FormField>
  ),
};

export const WithDescription: Story = {
  args: {
    label: "Email",
    description: "We'll use this to contact you about your order.",
    required: true,
  },
  render: (args) => (
    <FormField {...args}>
      <TextInput type="email" placeholder="you@example.com" />
    </FormField>
  ),
};

export const WithErrorFeedback: Story = {
  args: {
    label: "Email",
    required: true,
    feedback: {
      message: "Please enter a valid email address.",
      intent: "danger",
    },
  },
  render: (args) => (
    <FormField {...args}>
      <TextInput type="email" placeholder="you@example.com" defaultValue="invalid" />
    </FormField>
  ),
};

export const WithSuccessFeedback: Story = {
  args: {
    label: "Username",
    required: true,
    feedback: {
      message: "Username is available!",
      intent: "success",
    },
  },
  render: (args) => (
    <FormField {...args}>
      <TextInput placeholder="Choose a username" defaultValue="johndoe" />
    </FormField>
  ),
};

export const WithWarningFeedback: Story = {
  args: {
    label: "Password",
    required: true,
    feedback: {
      message: "Consider using a stronger password.",
      intent: "warning",
    },
  },
  render: (args) => (
    <FormField {...args}>
      <TextInput type="password" defaultValue="password123" />
    </FormField>
  ),
};

export const WithTextarea: Story = {
  args: {
    label: "Bio",
    description: "Tell us a bit about yourself.",
  },
  render: (args) => (
    <FormField {...args}>
      <Textarea placeholder="I like long walks on the beach..." />
    </FormField>
  ),
};

export const WithSelect: Story = {
  args: {
    label: "Country",
    required: true,
  },
  render: (args) => (
    <FormField {...args}>
      <Select
        value="us"
        options={[
          { value: "us", label: "United States" },
          { value: "uk", label: "United Kingdom" },
          { value: "ca", label: "Canada" },
        ]}
        onValueChange={() => {}}
        placeholder="Select a country"
      />
    </FormField>
  ),
};

export const FullExample: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <FormField label="Full Name" required>
        <TextInput placeholder="John Doe" />
      </FormField>

      <FormField label="Email" description="We'll never share your email." required>
        <TextInput type="email" placeholder="you@example.com" />
      </FormField>

      <FormField label="Username" feedback={{ message: "Username already taken.", intent: "danger" }} required>
        <TextInput defaultValue="johndoe" />
      </FormField>

      <FormField label="Bio">
        <Textarea placeholder="Tell us about yourself..." />
      </FormField>
    </div>
  ),
};

/**
 * `orientation="horizontal"`: the settings-page row. Label and description on
 * the left, the control on the right; under the `narrow` breakpoint it stacks.
 */
export const Horizontal: Story = {
  render: () => (
    <div className="flex w-[32rem] flex-col gap-5">
      <FormField orientation="horizontal" label="Email notifications" description="A summary of activity in your workspaces, once a day.">
        <Switch defaultChecked />
      </FormField>
      <FormField orientation="horizontal" label="Default region" description="Where new projects deploy unless you choose otherwise.">
        <Select
          className="w-44"
          defaultValue="syd"
          options={[
            { value: "syd", label: "Sydney" },
            { value: "fra", label: "Frankfurt" },
            { value: "iad", label: "Virginia" },
          ]}
        />
      </FormField>
      <FormField
        orientation="horizontal"
        label="Display name"
        description="Shown on comments and deploys."
        feedback={{ intent: "danger", message: "That name is taken." }}
      >
        <TextInput className="w-44" defaultValue="mei" />
      </FormField>
      <FormField orientation="horizontal" label="Password" description="Last changed 3 months ago.">
        <Button variant="outline" intent="neutral" size="sm">
          Change password
        </Button>
      </FormField>
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("form-field-feedback", "form-field-required");
