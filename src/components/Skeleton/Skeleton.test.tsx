/// <reference types="@testing-library/jest-dom" />
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("is hidden from screen readers", () => {
    const { container } = render(<Skeleton />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("is a circle when asked, and takes its size from className", () => {
    const { container } = render(<Skeleton circle className="size-8" />);
    expect(container.firstChild).toHaveClass("rounded-full", "size-8");
  });
});
