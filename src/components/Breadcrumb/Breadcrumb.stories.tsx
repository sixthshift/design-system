import type { Meta, StoryObj } from "@storybook/react";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { Breadcrumb } from "./Breadcrumb";
import { BreadcrumbLink } from "./components/BreadcrumbLink";
import { BreadcrumbPage } from "./components/BreadcrumbPage";

const meta: Meta<typeof Breadcrumb> = {
  title: "Components/Navigation/Breadcrumb",
  component: Breadcrumb,
  subcomponents: { BreadcrumbLink, BreadcrumbPage },
  parameters: { layout: "centered", docs: { subtitle: "Where this page sits, as a trail of links back up" } },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Default: Story = {
  render: () => (
    <Breadcrumb>
      <BreadcrumbLink href="#home">Home</BreadcrumbLink>
      <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
      <BreadcrumbLink href="#acme">acme-website</BreadcrumbLink>
      <BreadcrumbPage>Settings</BreadcrumbPage>
    </Breadcrumb>
  ),
};

/** A deep trail in a narrow space wraps rather than hiding levels. */
export const Wrapping: Story = {
  render: () => (
    <div className="w-64">
      <Breadcrumb>
        <BreadcrumbLink href="#home">Home</BreadcrumbLink>
        <BreadcrumbLink href="#org">Organisation settings</BreadcrumbLink>
        <BreadcrumbLink href="#billing">Billing and invoices</BreadcrumbLink>
        <BreadcrumbPage>Invoice 2026-0042</BreadcrumbPage>
      </Breadcrumb>
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("breadcrumb", "breadcrumb-link", "breadcrumb-page");
