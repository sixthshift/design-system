import { Avatar } from "@sixthshift/design-system/avatar";
import { Button } from "@sixthshift/design-system/button";
import { NavList, NavListGroup, NavListItem } from "@sixthshift/design-system/nav-list";
import { Sheet } from "@sixthshift/design-system/sheet";
import { FolderKanban, LayoutDashboard, Menu, Rocket, Settings, Users } from "lucide-react";
import { type ReactNode, useState } from "react";

const APP_SECTIONS = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
  { id: "projects", label: "Projects", icon: <FolderKanban /> },
  { id: "deploys", label: "Deploys", icon: <Rocket /> },
  { id: "team", label: "Team", icon: <Users /> },
  { id: "settings", label: "Settings", icon: <Settings /> },
];

/** The app's own navigation, with the current section marked. Not the settings sidebar: that one lives inside the page. */
function AppNav({ current }: { current: string }) {
  return (
    <NavList aria-label="App">
      <NavListGroup>
        {APP_SECTIONS.map((section) => (
          <NavListItem key={section.id} href={`#${section.id}`} icon={section.icon} current={section.id === current}>
            {section.label}
          </NavListItem>
        ))}
      </NavListGroup>
    </NavList>
  );
}

/**
 * A plain app around each in-app pattern (settings, pricing, list and detail), so it reads as a screen in a
 * product rather than a demo floating on a canvas: a top bar, the app's own
 * navigation on the left, and the page in the main area.
 *
 * It is scenery, not part of the pattern: copy the page inside `<main>`, not
 * this frame. It's here to show the two things a frame changes. The settings
 * sidebar sits beside the app's navigation, so the two must look different
 * enough not to compete (the app's has icons and sits on the subtle surface).
 * And on a phone the app's navigation moves behind a menu button, leaving the
 * whole width to the page.
 */
export function AppFrame({ children, current = "settings" }: { children: ReactNode; current?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="grid min-h-screen grid-rows-[auto_minmax(0,1fr)] bg-bg-normal text-fg-normal">
      <header className="flex h-14 items-center gap-3 border-border-normal border-b bg-bg-surface px-4">
        <Button variant="ghost" intent="neutral" size="sm" iconOnly aria-label="Menu" className="not-narrow:hidden" onClick={() => setMenuOpen(true)}>
          <Menu />
        </Button>
        <span className="flex items-center gap-2 font-semibold text-sm">
          <span aria-hidden="true" className="size-6 rounded-md bg-bg-brand" />
          Acme Cloud
        </span>
        <span className="ms-auto">
          <Avatar name="Mei Tanaka" size="sm" />
        </span>
      </header>
      <div className="grid not-narrow:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="narrow:hidden border-border-normal border-e bg-bg-subtle p-3">
          <AppNav current={current} />
        </aside>
        <main className="min-w-0 p-6 sm:p-10">{children}</main>
      </div>
      {menuOpen && (
        <Sheet open onOpenChange={setMenuOpen} side="left" size="sm" closable>
          <Sheet.Header>Acme Cloud</Sheet.Header>
          <Sheet.Body>
            <AppNav current={current} />
          </Sheet.Body>
        </Sheet>
      )}
    </div>
  );
}
