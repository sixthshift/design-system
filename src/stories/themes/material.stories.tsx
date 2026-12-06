import type { Meta, StoryObj } from "@storybook/react-vite";
import * as views from "./views";

export default {
  title: "Design System/Themes/Material 3/Colors",
  parameters: { layout: "padded" },
  globals: { themeName: "material" },
} satisfies Meta;

export const Palette: StoryObj = views.Palette;
export const Semantic: StoryObj = views.Semantic;
export const States: StoryObj = views.States;
