/// <reference types="@testing-library/jest-dom" />
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SaveBar } from "./SaveBar";

describe("SaveBar", () => {
  it("shows nothing while there are no changes, but keeps its live region", () => {
    render(<SaveBar open={false} onSave={() => {}} onDiscard={() => {}} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers Save and Discard when there are changes", () => {
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    render(<SaveBar open onSave={onSave} onDiscard={onDiscard} />);
    expect(screen.getByRole("status")).toHaveTextContent("You have unsaved changes");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onSave).toHaveBeenCalledOnce();
    expect(onDiscard).toHaveBeenCalledOnce();
  });

  it("holds both buttons while saving", () => {
    render(<SaveBar open saving onSave={() => {}} onDiscard={() => {}} />);
    expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Save/ })).toBeDisabled();
  });
});
