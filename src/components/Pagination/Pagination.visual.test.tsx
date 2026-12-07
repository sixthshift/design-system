import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./Pagination.stories";

const { Positions } = composeStories(stories);

describe("Pagination", () => {
  test.for(THEMES)("positions - %s", async (theme) => {
    await expectScreenshot(<Positions />, "positions", theme);
  });
});
