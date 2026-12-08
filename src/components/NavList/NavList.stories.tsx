import type { Meta, StoryObj } from "@storybook/react";
import { Bell, CreditCard, KeyRound, Palette, User, Users } from "lucide-react";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { NavListGroup } from "./components/NavListGroup";
import { NavListItem } from "./components/NavListItem";
import { NavList } from "./NavList";

const meta: Meta<typeof NavList> = {
  title: "Components/Navigation/NavList",
  component: NavList,
  subcomponents: { NavListGroup, NavListItem },
  parameters: { layout: "centered", docs: { subtitle: "A vertical list of links between the sections of one area" } },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof NavList>;

export const Default: Story = {
  render: () => (
    <NavList aria-label="Settings">
      <NavListGroup title="Account">
        <NavListItem href="#profile" icon={<User />} current>
          Profile
        </NavListItem>
        <NavListItem href="#notifications" icon={<Bell />}>
          Notifications
        </NavListItem>
        <NavListItem href="#appearance" icon={<Palette />}>
          Appearance
        </NavListItem>
        <NavListItem href="#security" icon={<KeyRound />}>
          Security
        </NavListItem>
      </NavListGroup>
      <NavListGroup title="Workspace">
        <NavListItem href="#members" icon={<Users />}>
          Members
        </NavListItem>
        <NavListItem href="#billing" icon={<CreditCard />}>
          Billing
        </NavListItem>
      </NavListGroup>
    </NavList>
  ),
};

/** No groups and no icons: a plain list of sections. */
export const Plain: Story = {
  render: () => (
    <NavList aria-label="Project settings">
      <NavListGroup>
        <NavListItem href="#general" current>
          General
        </NavListItem>
        <NavListItem href="#domains">Domains</NavListItem>
        <NavListItem href="#environment">Environment variables</NavListItem>
      </NavListGroup>
    </NavList>
  ),
};

export const ComponentTokens = componentTokensStory("nav-list-group-title", "nav-list-item");
