import { AlignmentScreen } from "./Alignment";
import { ContentScreen } from "./Content";
import { LayersScreen } from "./Layers";
import { MediaScreen } from "./Media";
import { OverlaysScreen } from "./Overlays";
import { SchedulingScreen } from "./Scheduling";
import { StatesScreen } from "./States";
import { StressScreen } from "./Stress";
import { SurfacesScreen } from "./Surfaces";

export { AlignmentScreen, ContentScreen, LayersScreen, MediaScreen, OverlaysScreen, SchedulingScreen, StatesScreen, StressScreen, SurfacesScreen };

/**
 * The screens in reading order. Kept out of the stories file, where every
 * named export is a story. `Everything` stacks them; the visual test walks them.
 */
export const SCREENS = [
  SchedulingScreen,
  MediaScreen,
  ContentScreen,
  OverlaysScreen,
  LayersScreen,
  AlignmentScreen,
  SurfacesScreen,
  StatesScreen,
  StressScreen,
] as const;
