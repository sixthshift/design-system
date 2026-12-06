import type { Meta, StoryObj } from "@storybook/react-vite";
import * as views from "./views";

export default {
  title: "Design System/Themes/Duolingo/Colors",
  parameters: { layout: "padded" },
  globals: { themeName: "duolingo" },
} satisfies Meta;

export const Palette: StoryObj = views.Palette;
export const Semantic: StoryObj = views.Semantic;
export const States: StoryObj = views.States;
