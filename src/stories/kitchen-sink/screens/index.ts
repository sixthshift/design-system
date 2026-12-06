import { AlignmentScreen } from "./Alignment";
import { ContentScreen } from "./Content";
import { DashboardScreen } from "./Dashboard";
import { LayersScreen } from "./Layers";
import { MediaScreen } from "./Media";
import { OverlaysScreen } from "./Overlays";
import { SchedulingScreen } from "./Scheduling";
import { SettingsScreen } from "./Settings";
import { StatesScreen } from "./States";
import { StressScreen } from "./Stress";
import { SurfacesScreen } from "./Surfaces";
import { TeamScreen } from "./Team";

export {
  AlignmentScreen,
  ContentScreen,
  DashboardScreen,
  LayersScreen,
  MediaScreen,
  OverlaysScreen,
  SchedulingScreen,
  SettingsScreen,
  StatesScreen,
  StressScreen,
  SurfacesScreen,
  TeamScreen,
};

/**
 * The screens in reading order. Kept out of the stories file, where every
 * named export is a story. `Everything` stacks them; the visual test walks them.
 */
export const SCREENS = [
  DashboardScreen,
  TeamScreen,
  SettingsScreen,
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
