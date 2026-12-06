import type { Meta, StoryObj } from "@storybook/react-vite";
import * as views from "./views";

export default {
  title: "Design System/Themes/Microsoft Fluent 2/Colors",
  parameters: { layout: "padded" },
  globals: { themeName: "fluent" },
} satisfies Meta;

export const Palette: StoryObj = views.Palette;
export const Semantic: StoryObj = views.Semantic;
export const States: StoryObj = views.States;
