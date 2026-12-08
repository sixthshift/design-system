"use client";

import { createContext, useContext } from "react";

export type DropdownMenuContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  activeIndex: number | null;
  refs: { setReference: (node: HTMLElement | null) => void; setFloating: (node: HTMLElement | null) => void };
  floatingStyles: React.CSSProperties;
  /** floating-ui's context, for the focus manager in the body. */
  floating: import("@floating-ui/react").FloatingContext;
  elementsRef: React.MutableRefObject<(HTMLElement | null)[]>;
  labelsRef: React.MutableRefObject<(string | null)[]>;
  inheritedBrand: string | undefined;
  getReferenceProps: (props?: React.HTMLProps<HTMLElement>) => Record<string, unknown>;
  getFloatingProps: (props?: React.HTMLProps<HTMLElement>) => Record<string, unknown>;
  getItemProps: ReturnType<typeof import("@floating-ui/react").useInteractions>["getItemProps"];
  menuId: string;
  triggerId: string;
};

export const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

export function useDropdownMenuContext() {
  const context = useContext(DropdownMenuContext);
  if (!context) throw new Error("DropdownMenu parts must be used inside <DropdownMenu>");
  return context;
}
