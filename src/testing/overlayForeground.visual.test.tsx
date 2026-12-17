/**
 * Every portalled surface sets its own text colour.
 *
 * Overlays and picker panels render in a portal on `document.body`, outside
 * any element the page colours its text on. A surface that paints a
 * background but leaves its text colour to inheritance shows the browser's
 * default black there: unreadable on `--bg-surface` in dark mode.
 *
 * Storybook's stylesheet colours `body` (.storybook/styles.css), which hides
 * exactly this, so each test paints `body` black inline first. That is what
 * an app that never colours `body` gets.
 *
 * Browser project, because the answer is the browser's cascade.
 */

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { DatePicker } from "../components/DatePicker";
import { DateTimePicker } from "../components/DateTimePicker";
import { DateTimeRangePicker } from "../components/DateTimeRangePicker";
import { HoverCard, HoverCardBody, HoverCardTrigger } from "../components/HoverCard";
import { Modal } from "../components/Modal";
import { Popover, PopoverBody } from "../components/Popover";
import { Sheet } from "../components/Sheet";
import { TimePicker } from "../components/TimePicker";

const BROWSER_DEFAULT = "rgb(0, 0, 0)";

/** `--fg-normal` in the current mode, resolved by the browser. */
function fgNormal(): string {
  const probe = document.createElement("div");
  probe.style.color = "var(--fg-normal)";
  document.body.appendChild(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

beforeEach(() => {
  document.documentElement.setAttribute("data-theme", "dark");
  document.body.style.color = BROWSER_DEFAULT;
});

afterEach(() => {
  document.body.style.removeProperty("color");
});

const plain = <span data-testid="plain">Plain text</span>;

describe("plain text inside an overlay takes --fg-normal, not the page's colour", () => {
  const overlays: [string, () => ReactElement][] = [
    ["Modal", () => <Modal aria-label="Modal">{plain}</Modal>],
    [
      "Sheet",
      () => (
        <Sheet open onOpenChange={() => {}} aria-label="Sheet">
          {plain}
        </Sheet>
      ),
    ],
    [
      "Popover",
      () => (
        <Popover defaultOpen>
          <Popover.Trigger>Open</Popover.Trigger>
          <PopoverBody>{plain}</PopoverBody>
        </Popover>
      ),
    ],
    [
      "HoverCard",
      () => (
        <HoverCard defaultOpen>
          <HoverCardTrigger>Open</HoverCardTrigger>
          <HoverCardBody>{plain}</HoverCardBody>
        </HoverCard>
      ),
    ],
  ];

  test.for(overlays)("%s", async ([, ui]) => {
    render(ui());
    const text = await screen.findByTestId("plain");
    expect(fgNormal()).not.toBe(BROWSER_DEFAULT);
    expect(getComputedStyle(text).color).toBe(fgNormal());
  });
});

/**
 * The pickers' own content (calendar days, time options, presets) rests on
 * `currentColor`, so the panel's colour is what it shows in.
 */
describe("a picker's panel takes --fg-normal, not the page's colour", () => {
  const pickers: [string, () => ReactElement][] = [
    ["DatePicker", () => <DatePicker aria-label="Date" />],
    ["TimePicker", () => <TimePicker aria-label="Time" />],
    ["DateTimePicker", () => <DateTimePicker aria-label="When" />],
    ["DateTimeRangePicker", () => <DateTimeRangePicker aria-label="When" />],
  ];

  test.for(pickers)("%s", async ([, ui]) => {
    const { container } = render(ui());
    const [toggle] = within(container).getAllByRole("button", { name: /^open/i });
    await userEvent.click(toggle!);
    const panel = await screen.findByRole("dialog");
    expect(getComputedStyle(panel).color).toBe(fgNormal());
  });
});
