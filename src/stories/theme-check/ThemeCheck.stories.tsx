import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";
import { Page } from "./Screen";
import {
  AlignmentScreen,
  ContentScreen,
  LayersScreen,
  MediaScreen,
  OverlaysScreen,
  SCREENS,
  SchedulingScreen,
  StatesScreen,
  StressScreen,
  SurfacesScreen,
} from "./screens";

/**
 * The theme check is for what a component's own stories can't show: the whole
 * library on one page under one theme, fed the content that breaks things
 * (long labels, every state, overlays on overlays, mixed rows, tinted
 * surfaces). It is a test bench, not a set of pages to copy; realistic pages
 * live in Patterns. Nothing here repeats a matrix a component's stories
 * already hold, or a page a pattern already shows.
 *
 * Screens live in ./screens/, one component each, so a story can show one
 * and `Everything` can stack them. theme-check.visual.test.tsx renders every
 * screen under every theme and mode and fails on page errors, content
 * spilling out of its card, and accessibility violations.
 */
const meta = {
  title: "Design System/Theme Check",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `The library on one page, at its hardest, for judging a theme quickly.
Pick a theme from the toolbar's Theme menu and a mode from the light/dark
toggle, and every screen follows. To copy a whole page into an app, see
[Patterns](?path=/docs/patterns-overview--docs) instead.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const All = () => (
  <Page>
    {SCREENS.map((Screen) => (
      <Screen key={Screen.name} />
    ))}
  </Page>
);

/** Every screen on one page: the quickest way to judge a theme as a whole. */
export const Everything: Story = { render: () => <All /> };

/**
 * Everything at phone width, in Storybook's `mobile1` viewport. Modals become
 * bottom sheets, grids collapse to one column, and anything that assumed a
 * wide screen shows it here.
 */
export const Phone: Story = {
  render: () => <All />,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** Every date and time picker. */
export const Scheduling: Story = {
  render: () => (
    <Page>
      <SchedulingScreen />
    </Page>
  ),
};

/** A drop zone and an image gallery. */
export const Media: Story = {
  render: () => (
    <Page>
      <MediaScreen />
    </Page>
  ),
};

/** An article through the typography ramp and Markdown, and the three card treatments. */
export const Content: Story = {
  render: () => (
    <Page>
      <ContentScreen />
    </Page>
  ),
};

/** Every floating layer, to judge surface, elevation and blur. */
export const Overlays: Story = {
  render: () => (
    <Page>
      <OverlaysScreen />
    </Page>
  ),
};

/** A failed submit, a read-only record, loading and an empty workspace. */
export const States: Story = {
  render: () => (
    <Page>
      <StatesScreen />
    </Page>
  ),
};

/** Long labels, unbroken strings and many items, in context. */
export const Stress: Story = {
  render: () => (
    <Page>
      <StressScreen />
    </Page>
  ),
};

/**
 * Overlays opened from inside overlays. The play function opens the sheet,
 * the dialog inside it, then the dropdown and the popover inside that, and
 * asserts each is genuinely on top: the element at its centre is its own.
 */
export const Layers: Story = {
  render: () => (
    <Page>
      <LayersScreen />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /** True when nothing paints over the middle of `element`. */
    const onTop = (element: HTMLElement) => {
      const box = element.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return hit !== null && element.contains(hit);
    };

    await userEvent.click(canvas.getByRole("button", { name: "Edit deployment" }));
    await userEvent.click(await screen.findByRole("button", { name: "Delete deployment" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete deployment" });
    await expect(onTop(dialog)).toBe(true);

    await userEvent.click(within(dialog).getByRole("combobox", { name: "Move traffic to" }));
    const listbox = await screen.findByRole("listbox");
    await expect(onTop(listbox)).toBe(true);
    await userEvent.keyboard("{Escape}");
    // Escape closes the dropdown, not the dialog under it.
    await expect(screen.getByRole("dialog", { name: "Delete deployment" })).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "What happens?" }));
    const popover = await screen.findByRole("dialog", { name: "What happens" });
    await expect(onTop(popover)).toBe(true);
  },
};

/** Different components sharing a toolbar row, at each size. */
export const Alignment: Story = {
  render: () => (
    <Page>
      <AlignmentScreen />
    </Page>
  ),
};

/** The same controls on the page, a sidebar, a card, a brand tint and inside messages. */
export const Surfaces: Story = {
  render: () => (
    <Page>
      <SurfacesScreen />
    </Page>
  ),
};
