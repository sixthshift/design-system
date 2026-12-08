import { describe, test } from "vitest";
import { composeStories, expectViewportScreenshot, openByClick, THEMES } from "../../testing/visual";
import * as stories from "./DropdownMenu.stories";

const { Default, Groups } = composeStories(stories);

describe("DropdownMenu", () => {
  test.for(THEMES)("default - %s", async (theme) => {
    await expectViewportScreenshot(<Default />, "default", theme, openByClick("Project actions", { role: "menu" }));
  });

  test.for(THEMES)("groups - %s", async (theme) => {
    await expectViewportScreenshot(<Groups />, "groups", theme, openByClick("Mei Tanaka", { role: "menu" }));
  });
});
