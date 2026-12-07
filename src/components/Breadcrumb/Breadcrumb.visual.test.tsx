import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./Breadcrumb.stories";

const { Wrapping } = composeStories(stories);

describe("Breadcrumb", () => {
  test.for(THEMES)("wrapping - %s", async (theme) => {
    await expectScreenshot(<Wrapping />, "wrapping", theme);
  });
});
