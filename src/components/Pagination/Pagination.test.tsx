/// <reference types="@testing-library/jest-dom" />
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pagination, pageSlots } from "./Pagination";

describe("pageSlots", () => {
  it("lists every page when they all fit", () => {
    expect(pageSlots(2, 5, 1)).toEqual([1, 2, 3, 4, 5]);
  });

  it.each([
    [1, [1, 2, 3, 4, 5, "gap-end", 12]],
    [6, [1, "gap-start", 5, 6, 7, "gap-end", 12]],
    [12, [1, "gap-start", 8, 9, 10, 11, 12]],
  ])("keeps seven slots at page %i of 12", (page, slots) => {
    expect(pageSlots(page, 12, 1)).toEqual(slots);
  });
});

describe("Pagination", () => {
  it("is a navigation landmark and marks the current page", () => {
    render(<Pagination pageCount={12} defaultPage={6} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 6" })).toHaveAttribute("aria-current", "page");
  });

  it("moves with previous, next and the page numbers", () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={12} defaultPage={6} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.click(screen.getByRole("button", { name: "Page 12" }));
    expect(onPageChange.mock.calls).toEqual([[7], [12]]);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("stays put when controlled until the parent moves it", () => {
    const { rerender } = render(<Pagination pageCount={5} page={2} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 4" }));
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    rerender(<Pagination pageCount={5} page={4} />);
    expect(screen.getByRole("button", { name: "Page 4" })).toHaveAttribute("aria-current", "page");
  });

  it("never submits the form it sits in", () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Pagination pageCount={5} />
      </form>
    );
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("renders links when pages have URLs, but not for a disabled previous", () => {
    render(<Pagination pageCount={5} defaultPage={1} getHref={(page) => `/list?page=${page}`} />);
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "/list?page=3");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  });
});
