import { within } from "@testing-library/react";
import { describe, test } from "vitest";
import { userEvent } from "vitest/browser";
import { composeStories, expectScreenshot, expectViewportScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./Card.stories";

const {
  Default,
  AllSizes,
  WithHeaderAction,
  BillCard,
  Elevated,
  Placeholder,
  PlaceholderSizes,
  Sections,
  SectionIntents,
  SectionSizes,
  EdgeToEdgeRows,
  Hoverable,
} = composeStories(stories);

describe("Card", () => {
  test.for(THEMES)("default - %s", async (theme) => {
    await expectScreenshot(<Default />, "default", theme);
  });

  test.for(THEMES)("all sizes - %s", async (theme) => {
    await expectScreenshot(<AllSizes />, "all-sizes", theme);
  });

  test.for(THEMES)("with header action - %s", async (theme) => {
    await expectScreenshot(<WithHeaderAction />, "with-header-action", theme);
  });

  test.for(THEMES)("bill card - %s", async (theme) => {
    await expectScreenshot(<BillCard />, "bill-card", theme);
  });

  test.for(THEMES)("elevated - %s", async (theme) => {
    await expectScreenshot(<Elevated />, "elevated", theme);
  });

  test.for(THEMES)("placeholder - %s", async (theme) => {
    await expectScreenshot(<Placeholder />, "placeholder", theme);
  });

  test.for(THEMES)("placeholder sizes - %s", async (theme) => {
    await expectScreenshot(<PlaceholderSizes />, "placeholder-sizes", theme);
  });

  test.for(THEMES)("sections - %s", async (theme) => {
    await expectScreenshot(<Sections />, "sections", theme);
  });

  test.for(THEMES)("section intents - %s", async (theme) => {
    await expectScreenshot(<SectionIntents />, "section-intents", theme);
  });

  test.for(THEMES)("section sizes - %s", async (theme) => {
    await expectScreenshot(<SectionSizes />, "section-sizes", theme);
  });

  // Focused, because the ring against the clipped corner is what can break.
  test.for(THEMES)("edge to edge rows - %s", async (theme) => {
    await expectViewportScreenshot(<EdgeToEdgeRows />, "edge-to-edge-rows", theme, async () => {
      await userEvent.tab();
    });
  });

  // Hovered, because at rest it is an ordinary card. This is the browser's real
  // pointer, and it stays where it is left: parked over the page it would hover
  // something in every later test file, so it goes back to the corner.
  test.for(THEMES)("hoverable - %s", async (theme) => {
    try {
      await expectViewportScreenshot(<Hoverable />, "hoverable-hovered", theme, async (subject) => {
        await userEvent.hover(within(subject).getByRole("button", { name: "Archive" }));
      });
    } finally {
      await userEvent.hover(document.documentElement, { position: { x: 0, y: 0 } });
    }
  });
});
