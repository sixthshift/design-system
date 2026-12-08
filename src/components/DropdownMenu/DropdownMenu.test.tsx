/// <reference types="@testing-library/jest-dom" />
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DropdownMenuBody } from "./components/DropdownMenuBody";
import { DropdownMenuItem } from "./components/DropdownMenuItem";
import { DropdownMenuSeparator } from "./components/DropdownMenuSeparator";
import { DropdownMenuTrigger } from "./components/DropdownMenuTrigger";
import { DropdownMenu } from "./DropdownMenu";

function Menu({ onRename = () => {}, onDelete = () => {} }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuBody>
        <DropdownMenuItem onSelect={onRename}>Rename</DropdownMenuItem>
        <DropdownMenuItem disabled>Archive</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem intent="danger" onSelect={onDelete}>
          Delete
        </DropdownMenuItem>
      </DropdownMenuBody>
    </DropdownMenu>
  );
}

describe("DropdownMenu", () => {
  it("is closed until the trigger is pressed, and the trigger says it opens a menu", () => {
    render(<Menu />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens a menu of menu items named by the trigger", async () => {
    render(<Menu />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    const menu = screen.getByRole("menu", { name: "Actions" });
    expect(menu).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Rename", "Archive", "Delete"]);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("runs the chosen item and closes", async () => {
    const onDelete = vi.fn();
    render(<Menu onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on Escape without choosing anything", async () => {
    const onRename = vi.fn();
    render(<Menu onRename={onRename} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(onRename).not.toHaveBeenCalled();
  });

  it("marks a destructive item, and disables what can't be chosen", async () => {
    render(<Menu />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute("data-intent", "danger");
    expect(screen.getByRole("menuitem", { name: "Archive" })).toBeDisabled();
  });
});
