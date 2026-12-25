import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import { DataTable } from "./DataTable";
import * as stories from "./DataTable.stories";

const { AllSizes, Empty, HiddenWhenNarrow, WithRowActions } = composeStories(stories);

const DESKTOP = [1280, 720] as const;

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

  describe("a column with hideWhenNarrow", () => {
    afterEach(() => page.viewport(...DESKTOP));

    // getByRole skips what isn't displayed, so this counts what a person gets.
    const shown = () => {
      const [head, row] = screen.getAllByRole("row");
      return [
        within(head!)
          .getAllByRole("columnheader")
          .map((th) => th.textContent),
        within(row!).getAllByRole("cell").length,
      ];
    };

    test("goes on a narrow screen, heading and cells together, and the rest stay lined up", async () => {
      await page.viewport(375, 720);
      render(<HiddenWhenNarrow />);
      expect(shown()).toEqual([["Order", "Customer", "Total"], 3]);
      const left = (role: string, name: string) => screen.getByRole(role, { name }).getBoundingClientRect().left;
      expect(left("columnheader", "Total")).toBe(left("cell", "$85.00"));
    });

    test("shows on a wide one", async () => {
      await page.viewport(...DESKTOP);
      render(<HiddenWhenNarrow />);
      expect(shown()).toEqual([["Order", "Customer", "Status", "Due", "Total"], 5]);
    });
  });
});
