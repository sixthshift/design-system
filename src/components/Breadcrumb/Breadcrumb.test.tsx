/// <reference types="@testing-library/jest-dom" />
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "./Breadcrumb";
import { BreadcrumbLink } from "./components/BreadcrumbLink";
import { BreadcrumbPage } from "./components/BreadcrumbPage";

describe("Breadcrumb", () => {
  const trail = (
    <Breadcrumb>
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
      <BreadcrumbLink href="/projects">Projects</BreadcrumbLink>
      <BreadcrumbPage>Settings</BreadcrumbPage>
    </Breadcrumb>
  );

  it("is a navigation landmark holding an ordered list, one item per level", () => {
    render(trail);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
    expect(nav.querySelector("ol")).toBeInTheDocument();
  });

  it("links the levels above and marks the current page", () => {
    render(trail);
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
    expect(screen.getByText("Settings")).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link", { name: "Settings" })).toBeNull();
  });

  it("puts a hidden separator between levels, not before the first", () => {
    render(trail);
    const items = screen.getAllByRole("listitem");
    expect(items[0]?.querySelector("svg")).toBeNull();
    expect(items[1]?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("renders a router link through asChild", () => {
    render(
      <Breadcrumb>
        <BreadcrumbLink asChild>
          <a href="/home" data-router="yes">
            Home
          </a>
        </BreadcrumbLink>
        <BreadcrumbPage>Here</BreadcrumbPage>
      </Breadcrumb>
    );
    const link = screen.getByRole("link", { name: "Home" });
    expect(link).toHaveAttribute("data-router", "yes");
    expect(link).toHaveClass("breadcrumb-link");
  });
});
