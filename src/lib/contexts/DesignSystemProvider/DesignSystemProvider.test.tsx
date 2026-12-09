/// <reference types="@testing-library/jest-dom" />

import { useComponents } from "@sixthshift/design-system/components";
import { useLocale } from "@sixthshift/design-system/locale";
import { useOverlayContext } from "@sixthshift/design-system/overlay";
import { renderHook } from "@testing-library/react";
import type { PropsWithChildren, ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { DesignSystemProvider } from "./DesignSystemProvider";

const RouterLink = ({ children }: { href: string; children: ReactNode }) => <span>{children}</span>;

describe("DesignSystemProvider", () => {
  it("provides the locale, the component overrides and the overlay stacks", () => {
    const wrapper = ({ children }: PropsWithChildren) => (
      <DesignSystemProvider locale="en-GB" components={{ Link: RouterLink }}>
        {children}
      </DesignSystemProvider>
    );
    const { result } = renderHook(() => ({ locale: useLocale(), components: useComponents(), overlay: useOverlayContext() }), { wrapper });

    expect(result.current.locale.locale).toBe("en-GB");
    expect(result.current.components.Link).toBe(RouterLink);
    expect(result.current.overlay.modalStack).toBeDefined();
  });

  it("falls back to en-US and the library's own components when given nothing", () => {
    const { result } = renderHook(() => ({ locale: useLocale(), components: useComponents() }), { wrapper: DesignSystemProvider });

    expect(result.current.locale.locale).toBe("en-US");
    expect(result.current.components.Link).toBeDefined();
  });
});
