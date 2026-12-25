import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import { DataTable } from "./DataTable";
import * as stories from "./DataTable.stories";

const { AllSizes, Empty, WithRowActions } = composeStories(stories);

describe("DataTable", () => {
  test.for(THEMES)("all sizes - %s", async (theme) => {
    await expectScreenshot(<AllSizes />, "all-sizes", theme);
  });

  test.for(THEMES)("empty - %s", async (theme) => {
    await expectScreenshot(<Empty />, "empty", theme);
  });

  test.for(THEMES)("with row actions - %s", async (theme) => {
    await expectScreenshot(<WithRowActions />, "with-row-actions", theme);
  });

  // Needs real layout: a visually hidden heading is absolutely positioned, so
  // unless the wrapper contains it, it widens the page instead of the table.
  test("a wide table scrolls inside its wrapper, not the page", () => {
    render(
      <div style={{ width: 200 }}>
        <DataTable
          columns={[
            { id: "name", header: "Name", cell: () => <div style={{ width: 3000 }}>Wide</div> },
            { id: "actions", header: <span className="sr-only">Actions</span>, cell: () => "Edit" },
          ]}
          rows={[{ id: "1" }]}
          getRowId={(row) => row.id}
        />
      </div>
    );
    const wrapper = screen.getByRole("table").parentElement as HTMLElement;
    expect(wrapper.scrollWidth).toBeGreaterThan(3000);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });
});
