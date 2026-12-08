import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./SaveBar.stories";

const { States } = composeStories(stories);

describe("SaveBar", () => {
  test.for(THEMES)("states - %s", async (theme) => {
    await expectScreenshot(<States />, "states", theme);
  });
});
