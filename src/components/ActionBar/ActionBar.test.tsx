/// <reference types="@testing-library/jest-dom" />
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { ActionBar } from "./ActionBar";

// Scrolling a covered field clear needs real layout: the Default story's play function checks it in a browser.
describe("ActionBar", () => {
  it("shows its message and actions", () => {
    render(
      <ActionBar message="Total $84.00">
        <button type="button">Checkout</button>
      </ActionBar>
    );
    expect(screen.getByText("Total $84.00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Checkout" })).toBeInTheDocument();
  });

  it("is a landmark only when it has a name", () => {
    const { rerender } = render(<ActionBar message="Total" />);
    expect(screen.queryByRole("region")).toBeNull();
    rerender(<ActionBar aria-label="Checkout" message="Total" />);
    expect(screen.getByRole("region", { name: "Checkout" })).toBeInTheDocument();
  });

  it("is empty while its message and actions are switched off, so a status has nothing to announce", () => {
    render(
      <ActionBar role="status" message={false}>
        {false}
      </ActionBar>
    );
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("lets a caller's className win and forwards its ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ActionBar ref={ref} className="bottom-14" data-testid="bar" />);
    expect(ref.current).toBe(screen.getByTestId("bar"));
    expect(ref.current).toHaveClass("bottom-14");
    expect(ref.current).not.toHaveClass("bottom-0");
  });
});
