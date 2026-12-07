import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Components/Actions/Button",
  component: Button,
  parameters: {
    layout: "centered",
    docs: { subtitle: "A single action, factored into fill, meaning and size" },
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["solid", "outline", "ghost"],
    },
    intent: {
      control: "select",
      options: ["brand", "neutral", "danger", "success", "warning"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg", "xl"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

/**
 * Clicks fire, a disabled button cannot be clicked at all, and the focus ring is
 * keyboard-only.
 *
 * `:focus-visible` is a browser heuristic and `pointer-events: none` is CSS;
 * neither is something a simulated DOM can answer.
 */
export const ClickPlay: Story = {
  render: function ClickPlayStory() {
    const [count, setCount] = useState(0);
    return (
      <div className="flex items-center gap-4">
        <Button onClick={() => setCount((c) => c + 1)}>Clicked {count}</Button>
        <Button disabled onClick={() => setCount((c) => c + 100)}>
          Disabled
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: /^Clicked/ });

    await userEvent.click(button);
    await expect(canvas.getByRole("button", { name: "Clicked 1" })).toBeInTheDocument();

    // A disabled button is unclickable in CSS, not merely ignored in JS:
    // user-event refuses to click it, exactly as a real user could not.
    const disabled = canvas.getByRole("button", { name: "Disabled" });
    await expect(disabled).toBeDisabled();
    await expect(getComputedStyle(disabled).pointerEvents).toBe("none");

    // Keyboard focus shows the ring. Not asserted for pointer focus: whether a
    // synthesised click counts as a pointer modality for `:focus-visible` is the
    // harness's business, not the component's.
    button.blur();
    await userEvent.keyboard("{Tab}");
    await expect(document.activeElement?.matches(":focus-visible")).toBe(true);
  },
};

export const Default: Story = {
  args: {
    children: "Button",
  },
};

export const VariantIntentMatrix: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_1fr_1fr_1fr_1fr_1fr] items-center gap-3">
      {/* Header row */}
      <div />
      <div className="text-center text-fg-subtle text-sm">brand</div>
      <div className="text-center text-fg-subtle text-sm">neutral</div>
      <div className="text-center text-fg-subtle text-sm">danger</div>
      <div className="text-center text-fg-subtle text-sm">success</div>
      <div className="text-center text-fg-subtle text-sm">warning</div>

      {/* Solid row */}
      <div className="text-fg-subtle text-sm">solid</div>
      <Button variant="solid" intent="brand">
        Button
      </Button>
      <Button variant="solid" intent="neutral">
        Button
      </Button>
      <Button variant="solid" intent="danger">
        Button
      </Button>
      <Button variant="solid" intent="success">
        Button
      </Button>
      <Button variant="solid" intent="warning">
        Button
      </Button>

      {/* Outline row */}
      <div className="text-fg-subtle text-sm">outline</div>
      <Button variant="outline" intent="brand">
        Button
      </Button>
      <Button variant="outline" intent="neutral">
        Button
      </Button>
      <Button variant="outline" intent="danger">
        Button
      </Button>
      <Button variant="outline" intent="success">
        Button
      </Button>
      <Button variant="outline" intent="warning">
        Button
      </Button>

      {/* Ghost row */}
      <div className="text-fg-subtle text-sm">ghost</div>
      <Button variant="ghost" intent="brand">
        Button
      </Button>
      <Button variant="ghost" intent="neutral">
        Button
      </Button>
      <Button variant="ghost" intent="danger">
        Button
      </Button>
      <Button variant="ghost" intent="success">
        Button
      </Button>
      <Button variant="ghost" intent="warning">
        Button
      </Button>

      {/* Inline row — not a variant, but it takes every intent */}
      <div className="text-fg-subtle text-sm">inline</div>
      <Button inline intent="brand">
        Button
      </Button>
      <Button inline intent="neutral">
        Button
      </Button>
      <Button inline intent="danger">
        Button
      </Button>
      <Button inline intent="success">
        Button
      </Button>
      <Button inline intent="warning">
        Button
      </Button>
    </div>
  ),
};

export const AllSizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="xs">Extra Small</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl">Extra Large</Button>
      <Button iconOnly aria-label="Star">
        ★
      </Button>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button>Default</Button>
      <Button disabled>Disabled</Button>
      <Button loading>Loading</Button>
      <Button loading disabled>
        Both
      </Button>
    </div>
  ),
};

export const AsChild: Story = {
  render: () => (
    <Button asChild>
      <a href="https://example.com">Link as Button</a>
    </Button>
  ),
};

export const ComponentTokens = componentTokensStory("btn");
