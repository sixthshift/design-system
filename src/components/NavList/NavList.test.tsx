/// <reference types="@testing-library/jest-dom" />
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavListGroup } from "./components/NavListGroup";
import { NavListItem } from "./components/NavListItem";
import { NavList } from "./NavList";

describe("NavList", () => {
  const list = (
    <NavList aria-label="Settings">
      <NavListGroup title="Account">
        <NavListItem href="/profile" current icon={<svg />}>
          Profile
        </NavListItem>
        <NavListItem href="/security">Security</NavListItem>
      </NavListGroup>
    </NavList>
  );

  it("is a named navigation landmark of links in a list", () => {
    render(list);
    const nav = screen.getByRole("navigation", { name: "Settings" });
    expect(within(nav).getAllByRole("listitem")).toHaveLength(2);
    expect(within(nav).getByRole("link", { name: "Security" })).toHaveAttribute("href", "/security");
  });

  it("marks the current page, and only that one", () => {
    render(list);
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Security" })).not.toHaveAttribute("aria-current");
  });

  it("keeps the icon out of the link's name", () => {
    render(list);
    expect(screen.getByRole("link", { name: "Profile" }).querySelector("svg")?.parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("renders a router link through asChild", () => {
    render(
      <NavList aria-label="Settings">
        <NavListGroup>
          <NavListItem asChild current>
            <a href="/x" data-router="yes">
              X
            </a>
          </NavListItem>
        </NavListGroup>
      </NavList>
    );
    const link = screen.getByRole("link", { name: "X" });
    expect(link).toHaveAttribute("data-router", "yes");
    expect(link).toHaveAttribute("aria-current", "page");
  });
});
