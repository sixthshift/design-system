import { Button } from "@sixthshift/design-system/button";
import type { Meta, StoryObj } from "@storybook/react";
import { Copy, ExternalLink, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { DropdownMenuBody } from "./components/DropdownMenuBody";
import { DropdownMenuItem } from "./components/DropdownMenuItem";
import { DropdownMenuLabel } from "./components/DropdownMenuLabel";
import { DropdownMenuSeparator } from "./components/DropdownMenuSeparator";
import { DropdownMenuTrigger } from "./components/DropdownMenuTrigger";
import { DropdownMenu } from "./DropdownMenu";

const meta: Meta<typeof DropdownMenu> = {
  title: "Components/Overlays/DropdownMenu",
  component: DropdownMenu,
  subcomponents: { DropdownMenuTrigger, DropdownMenuBody, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel },
  parameters: { layout: "centered", docs: { subtitle: "A list of actions that opens from a button" } },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof DropdownMenu>;

/** The "⋯" menu at the end of a row: everyday actions, a separator, then the destructive one. */
export const Default: Story = {
  render: () => {
    const [last, setLast] = useState("nothing yet");
    return (
      <div className="flex flex-col items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" intent="neutral" iconOnly aria-label="Project actions">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuBody>
            <DropdownMenuItem icon={<ExternalLink />} onSelect={() => setLast("Open")}>
              Open
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Pencil />} shortcut="R" onSelect={() => setLast("Rename")}>
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Copy />} onSelect={() => setLast("Duplicate")}>
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<Trash2 />} intent="danger" onSelect={() => setLast("Delete")}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuBody>
        </DropdownMenu>
        <span className="text-fg-subtle text-sm" role="status">
          Chose: {last}
        </span>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Project actions" });
    // Keyboard: open with Enter, move down, choose with Enter, focus comes back.
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    // Opening from the keyboard moves focus to the first item a frame later;
    // wait for it, as a person's next key press always would.
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Open" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvas.getByRole("status")).toHaveTextContent("Chose: Rename");
    await expect(screen.queryByRole("menu")).toBeNull();
    await expect(trigger).toHaveFocus();
  },
};

/** Labelled groups, a disabled item, and a text trigger. */
export const Groups: Story = {
  render: () => (
    <DropdownMenu placement="bottom-start">
      <DropdownMenuTrigger asChild>
        <Button variant="outline" intent="neutral">
          Mei Tanaka
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuBody>
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Settings</DropdownMenuItem>
        <DropdownMenuItem disabled>Billing (owners only)</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Sign out</DropdownMenuItem>
      </DropdownMenuBody>
    </DropdownMenu>
  ),
};

export const ComponentTokens = componentTokensStory("dropdown-menu", "dropdown-menu-item", "dropdown-menu-separator", "dropdown-menu-label");
