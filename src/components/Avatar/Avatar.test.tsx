/// <reference types="@testing-library/jest-dom" />
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, initialsOf } from "./Avatar";

describe("Avatar", () => {
  it.each([
    ["Mei Tanaka", "MT"],
    ["cher", "C"],
    ["  Ana  María  López ", "AL"],
    ["", ""],
  ])("takes the initials of %j as %j", (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });

  it("is an image named for the person", () => {
    render(<Avatar name="Mei Tanaka" />);
    expect(screen.getByRole("img", { name: "Mei Tanaka" })).toHaveTextContent("MT");
  });

  it("shows the picture, and falls back to initials when it fails to load", () => {
    const { container } = render(<Avatar name="Mei Tanaka" src="/mei.png" />);
    const img = container.querySelector("img") as HTMLImageElement;
    expect(img).toHaveAttribute("src", "/mei.png");
    expect(img).toHaveAttribute("alt", "");
    fireEvent.error(img);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img", { name: "Mei Tanaka" })).toHaveTextContent("MT");
  });

  it("tries again when the picture changes", () => {
    const { container, rerender } = render(<Avatar name="Mei Tanaka" src="/a.png" />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    rerender(<Avatar name="Mei Tanaka" src="/b.png" />);
    expect(container.querySelector("img")).toHaveAttribute("src", "/b.png");
  });
});
