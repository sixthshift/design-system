/// <reference types="@testing-library/jest-dom" />
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Accordion } from "./Accordion";
import { AccordionItem } from "./components/AccordionItem";

describe("Accordion", () => {
  it("renders each item as a native details with its title as the summary", () => {
    const { container } = render(
      <Accordion>
        <AccordionItem title="One">First</AccordionItem>
        <AccordionItem title="Two" defaultOpen>
          Second
        </AccordionItem>
      </Accordion>
    );
    const [one, two] = container.querySelectorAll("details");
    expect(one?.querySelector("summary")).toHaveTextContent("One");
    expect(one).not.toHaveAttribute("open");
    expect(two).toHaveAttribute("open");
  });

  it("gives every item one shared name when exclusive, and none otherwise", () => {
    const { container, rerender } = render(
      <Accordion exclusive>
        <AccordionItem title="One">a</AccordionItem>
        <AccordionItem title="Two">b</AccordionItem>
      </Accordion>
    );
    const names = Array.from(container.querySelectorAll("details"), (d) => d.getAttribute("name"));
    expect(names[0]).toBeTruthy();
    expect(names[1]).toBe(names[0]);
    rerender(
      <Accordion>
        <AccordionItem title="One">a</AccordionItem>
      </Accordion>
    );
    expect(container.querySelector("details")).not.toHaveAttribute("name");
  });

  it("reports toggles, and a controlled item keeps the parent's state", () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <Accordion>
        <AccordionItem title="One" open={false} onOpenChange={onOpenChange}>
          a
        </AccordionItem>
      </Accordion>
    );
    const details = container.querySelector("details") as HTMLDetailsElement;
    details.open = true;
    fireEvent(details, new Event("toggle"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(details.open).toBe(false);
    expect(screen.getByText("One")).toBeInTheDocument();
  });
});
