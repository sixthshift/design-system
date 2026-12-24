/// <reference types="@testing-library/jest-dom" />
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button";
import { Card } from ".";

describe("Card", () => {
  it("renders as a div element", () => {
    render(<Card data-testid="card">Content</Card>);
    expect(screen.getByTestId("card").tagName).toBe("DIV");
  });

  it("renders children", () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText("Card content")).toBeInTheDocument();
  });

  it("forwards ref", () => {
    const ref = vi.fn();
    render(<Card ref={ref}>Content</Card>);
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLDivElement));
  });

  it("applies default classes", () => {
    render(<Card data-testid="card">Content</Card>);
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("rounded-xl");
    expect(card).toHaveClass("border");
    expect(card).toHaveClass("p-4");
  });

  it("does not apply flex-col by default", () => {
    render(<Card data-testid="card">Content</Card>);
    const card = screen.getByTestId("card");
    expect(card).not.toHaveClass("flex");
    expect(card).not.toHaveClass("flex-col");
  });

  it("merges custom className", () => {
    render(
      <Card data-testid="card" className="custom-class">
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("custom-class");
    expect(card).toHaveClass("rounded-xl");
  });
});

describe("Card variant", () => {
  it("is outlined and flat by default", () => {
    render(<Card data-testid="card">Content</Card>);
    const card = screen.getByTestId("card");
    expect(card).not.toHaveAttribute("data-variant");
    expect(card).toHaveClass("border");
    expect(card).not.toHaveClass("shadow-sm");
    expect(card).not.toHaveClass("border-dashed");
  });

  it("lifts an elevated card off the page", () => {
    render(
      <Card data-testid="card" variant="elevated">
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveAttribute("data-variant", "elevated");
    expect(card).toHaveClass("border", "shadow-sm");
  });

  it("renders a placeholder as a dashed, unraised slot", () => {
    render(
      <Card data-testid="card" variant="placeholder">
        Empty
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveAttribute("data-variant", "placeholder");
    expect(card).toHaveClass("border", "border-dashed");
    expect(card).not.toHaveClass("shadow-sm");
  });

  it("keeps a placeholder clickable, as an add tile", async () => {
    const onClick = vi.fn();
    render(
      <Card variant="placeholder" onClick={onClick}>
        Add a card
      </Card>
    );
    await userEvent.click(screen.getByRole("button", { name: "Add a card" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Card with title", () => {
  it("renders title in header", () => {
    render(<Card title="My Title">Content</Card>);
    expect(screen.getByText("My Title")).toBeInTheDocument();
  });

  it("renders title with font-semibold", () => {
    render(
      <Card title="My Title" data-testid="card">
        Content
      </Card>
    );
    const titleElement = screen.getByText("My Title");
    // The title is wrapped in a div with font-semibold
    expect(titleElement).toHaveClass("font-semibold");
  });

  it("renders the header row above the content", () => {
    render(<Card title="My Title">Content</Card>);
    const header = screen.getByText("My Title").parentElement;
    expect(header).toHaveClass("mb-4");
  });

  it("does not make the header a banner landmark", () => {
    // A <header> at the top level of a plain <div> is a banner, so two titled
    // cards on one page would claim two page banners.
    render(
      <>
        <Card title="One">Content</Card>
        <Card title="Two">Content</Card>
      </>
    );
    expect(screen.queryAllByRole("banner")).toHaveLength(0);
  });

  it("scales header spacing with size", () => {
    const { rerender } = render(<Card title="T" size="xs" />);
    expect(screen.getByText("T").parentElement).toHaveClass("mb-2", "gap-2");
    rerender(<Card title="T" size="xl" />);
    expect(screen.getByText("T").parentElement).toHaveClass("mb-6", "gap-4");
  });

  it("renders ReactNode as title", () => {
    render(<Card title={<span data-testid="custom-title">Custom</span>}>Content</Card>);
    expect(screen.getByTestId("custom-title")).toBeInTheDocument();
  });
});

describe("Card size", () => {
  // The ramp is 8 / 12 / 16 / 24 / 32px, with radius never exceeding padding.
  const ramp = [
    { size: "xs", padding: "p-2", radius: "rounded-md" },
    { size: "sm", padding: "p-3", radius: "rounded-lg" },
    { size: "md", padding: "p-4", radius: "rounded-xl" },
    { size: "lg", padding: "p-6", radius: "rounded-xl" },
    { size: "xl", padding: "p-8", radius: "rounded-xl" },
  ] as const;

  it.for(ramp)("$size pairs $padding with $radius", ({ size, padding, radius }) => {
    render(
      <Card data-testid="card" size={size}>
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass(padding);
    expect(card).toHaveClass(radius);
  });

  it("defaults to md", () => {
    render(<Card data-testid="card">Content</Card>);
    expect(screen.getByTestId("card")).toHaveClass("p-4", "rounded-xl");
  });

  it("does not set a font size at any step, so typography presets win", () => {
    for (const { size } of ramp) {
      const { container, unmount } = render(<Card size={size}>Content</Card>);
      expect(container.firstElementChild?.className).not.toMatch(/\btext-(xs|sm|base|lg|xl)\b/);
      unmount();
    }
  });

  it("lets className override the ramp's padding", () => {
    render(
      <Card data-testid="card" size="lg" className="p-0">
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("p-0");
    expect(card).not.toHaveClass("p-6");
  });
});

describe("Card with headerAction", () => {
  it("renders headerAction", () => {
    render(
      <Card title="Title" headerAction={<Button>Action</Button>}>
        Content
      </Card>
    );
    expect(screen.getByRole("button", { name: "Action" })).toBeInTheDocument();
  });

  it("renders headerAction without title", () => {
    render(<Card headerAction={<Button>Action</Button>}>Content</Card>);
    expect(screen.getByRole("button", { name: "Action" })).toBeInTheDocument();
  });

  it("positions headerAction with shrink-0", () => {
    render(
      <Card title="Title" headerAction={<Button data-testid="action">Action</Button>}>
        Content
      </Card>
    );
    const actionWrapper = screen.getByTestId("action").parentElement;
    expect(actionWrapper).toHaveClass("shrink-0");
  });
});

describe("Card without header", () => {
  it("does not render a header row when no title or headerAction", () => {
    render(
      <Card data-testid="card">
        <p>Content</p>
      </Card>
    );
    // The paragraph is the card's only child; no header wrapper precedes it.
    expect(screen.getByTestId("card").children).toHaveLength(1);
    expect(screen.getByTestId("card").firstElementChild?.tagName).toBe("P");
  });
});

describe("Interactive Card (onClick)", () => {
  it("adds role=button and tabIndex when onClick is provided", () => {
    render(
      <Card data-testid="card" onClick={() => {}}>
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveAttribute("role", "button");
    expect(card).toHaveAttribute("tabindex", "0");
  });

  it("does not add role or tabIndex without onClick", () => {
    render(<Card data-testid="card">Content</Card>);
    const card = screen.getByTestId("card");
    expect(card).not.toHaveAttribute("role");
    expect(card).not.toHaveAttribute("tabindex");
  });

  it("applies interactive classes when onClick is provided", () => {
    render(
      <Card data-testid="card" onClick={() => {}}>
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("cursor-pointer");
    expect(card).toHaveClass("transition-colors");
  });

  it("does not apply interactive classes without onClick", () => {
    render(<Card data-testid="card">Content</Card>);
    const card = screen.getByTestId("card");
    expect(card).not.toHaveClass("cursor-pointer");
  });

  it("fires onClick on click", async () => {
    const handleClick = vi.fn();
    render(<Card onClick={handleClick}>Content</Card>);
    await userEvent.click(screen.getByText("Content"));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("fires onClick on Enter key", async () => {
    const handleClick = vi.fn();
    render(
      <Card data-testid="card" onClick={handleClick}>
        Content
      </Card>
    );
    screen.getByTestId("card").focus();
    await userEvent.keyboard("{Enter}");
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("fires onClick on Space key", async () => {
    const handleClick = vi.fn();
    render(
      <Card data-testid="card" onClick={handleClick}>
        Content
      </Card>
    );
    screen.getByTestId("card").focus();
    await userEvent.keyboard(" ");
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("does not fire onClick on other keys", async () => {
    const handleClick = vi.fn();
    render(
      <Card data-testid="card" onClick={handleClick}>
        Content
      </Card>
    );
    screen.getByTestId("card").focus();
    await userEvent.keyboard("a");
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("calls custom onKeyDown alongside keyboard activation", async () => {
    const handleClick = vi.fn();
    const handleKeyDown = vi.fn();
    render(
      <Card data-testid="card" onClick={handleClick} onKeyDown={handleKeyDown}>
        Content
      </Card>
    );
    screen.getByTestId("card").focus();
    await userEvent.keyboard("{Enter}");
    expect(handleClick).toHaveBeenCalledOnce();
    expect(handleKeyDown).toHaveBeenCalledOnce();
  });
});

describe("Card padding", () => {
  it("drops the card's padding and clips to the size's corners", () => {
    render(
      <Card data-testid="card" size="lg" padding="none">
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("p-0", "overflow-clip", "rounded-xl");
    expect(card).not.toHaveClass("p-6");
  });

  it("does not clip by default", () => {
    render(<Card data-testid="card">Content</Card>);
    expect(screen.getByTestId("card")).not.toHaveClass("overflow-clip");
  });

  it("gives the header a section of its own", () => {
    render(
      <Card padding="none" title="Title" headerAction={<Button>Action</Button>}>
        Content
      </Card>
    );
    const header = screen.getByText("Title").parentElement;
    expect(header).toHaveClass("card-section", "p-4", "justify-between", "mb-0");
    expect(header).not.toHaveClass("mb-4");
    expect(header).toContainElement(screen.getByRole("button", { name: "Action" }));
  });
});

describe("Card.Section", () => {
  it.for([
    ["xs", "p-2"],
    ["sm", "p-3"],
    ["md", "p-4"],
    ["lg", "p-6"],
    ["xl", "p-8"],
  ] as const)("pads itself by the card's %s size", ([size, padding]) => {
    render(
      <Card size={size} padding="none">
        <Card.Section>Section</Card.Section>
      </Card>
    );
    expect(screen.getByText("Section")).toHaveClass(padding);
  });

  it("defaults to md, like the card", () => {
    render(
      <Card padding="none">
        <Card.Section>Section</Card.Section>
      </Card>
    );
    expect(screen.getByText("Section")).toHaveClass("p-4");
  });

  it("follows the nearest card when cards nest", () => {
    render(
      <Card size="xl" padding="none">
        <Card.Section>
          <Card padding="none">
            <Card.Section>Inner</Card.Section>
          </Card>
        </Card.Section>
      </Card>
    );
    expect(screen.getByText("Inner")).toHaveClass("p-4");
  });

  it("is untinted without an intent", () => {
    render(<Card.Section>Section</Card.Section>);
    const section = screen.getByText("Section");
    expect(section).not.toHaveAttribute("data-intent");
    expect(section).not.toHaveAttribute("data-tinted");
  });

  it("tints with an intent, neutral included", () => {
    render(
      <>
        <Card.Section intent="warning">Stale</Card.Section>
        <Card.Section intent="neutral">Footer</Card.Section>
      </>
    );
    for (const [text, intent] of [
      ["Stale", "warning"],
      ["Footer", "neutral"],
    ] as const) {
      expect(screen.getByText(text)).toHaveAttribute("data-intent", intent);
      expect(screen.getByText(text)).toHaveAttribute("data-tinted", "true");
    }
  });

  it("forwards ref and merges className last", () => {
    const ref = vi.fn();
    render(
      <Card.Section ref={ref} className="p-1">
        Section
      </Card.Section>
    );
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    expect(screen.getByText("Section")).toHaveClass("p-1");
    expect(screen.getByText("Section")).not.toHaveClass("p-4");
  });
});

describe("Card hoverable", () => {
  it("lifts on hover without becoming interactive", () => {
    render(
      <Card data-testid="card" hoverable>
        Content
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("hover:shadow-md");
    expect(card).not.toHaveClass("cursor-pointer");
    expect(card).not.toHaveAttribute("role");
    expect(card).not.toHaveAttribute("tabindex");
  });

  it("is off by default", () => {
    render(<Card data-testid="card">Content</Card>);
    expect(screen.getByTestId("card")).not.toHaveClass("hover:shadow-md");
  });

  it("composes with onClick", () => {
    render(
      <Card hoverable onClick={() => {}}>
        Content
      </Card>
    );
    expect(screen.getByRole("button")).toHaveClass("cursor-pointer", "hover:shadow-md");
  });
});
