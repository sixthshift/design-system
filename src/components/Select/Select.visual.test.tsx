import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test } from "vitest";
import { composeStories, expectScreenshot, expectViewportScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./Select.stories";

const { Default, Disabled, MultipleClearable, AllSizes, AllStates, WithTick } = composeStories(stories);

describe("Select", () => {
  test.for(THEMES)("default - %s", async (theme) => {
    await expectScreenshot(<Default />, "default", theme);
  });

  test.for(THEMES)("disabled - %s", async (theme) => {
    await expectScreenshot(<Disabled />, "disabled", theme);
  });

  test.for(THEMES)("multiple clearable - %s", async (theme) => {
    await expectScreenshot(<MultipleClearable />, "multiple-clearable", theme);
  });

  test.for(THEMES)("all sizes - %s", async (theme) => {
    await expectScreenshot(<AllSizes />, "all-sizes", theme);
  });

  test.for(THEMES)("all states - %s", async (theme) => {
    await expectScreenshot(<AllStates />, "all-states", theme);
  });

  // Open: the tick only exists in the portalled listbox.
  test.for(THEMES)("with tick - %s", async (theme) => {
    await expectViewportScreenshot(<WithTick />, "with-tick", theme, async (subject) => {
      await userEvent.click(within(subject).getByRole("combobox"));
      await screen.findByRole("listbox");
    });
  });
});
