import { ComponentsProvider, type ComponentsProviderProps } from "@sixthshift/design-system/components";
import { LocaleProvider } from "@sixthshift/design-system/locale";
import { OverlayProvider, type OverlayProviderProps } from "@sixthshift/design-system/overlay";
import type { PropsWithChildren } from "react";

export type DesignSystemProviderProps = PropsWithChildren<{
  /**
   * A BCP 47 locale tag, such as `en-GB`. Sets the date and time components'
   * clock, date order, first day of the week and the text they show.
   * @default "en-US"
   */
  locale?: string | undefined;
  /** Components the library renders in place of its own, such as your router's `Link`. */
  components?: ComponentsProviderProps["components"] | undefined;
  /** Where modals and toasts render, and which toast store they read. See `OverlayProvider`. */
  overlay?: Omit<OverlayProviderProps, "children"> | undefined;
}>;

/**
 * The app-wide settings, in one wrapper around the app: its locale, its
 * component overrides, and the stacks modals and toasts open on.
 *
 * Optional. Every component works without it, on the defaults: `en-US`, plain
 * `<a>` links, and no `useModal` or `useToast` stack.
 *
 * Wrap the app once. It renders an `OverlayProvider`, so it can't nest inside
 * another one; to give part of a page another locale, use `LocaleProvider`.
 */
export const DesignSystemProvider = ({ locale, components = {}, overlay, children }: DesignSystemProviderProps) => (
  <LocaleProvider locale={locale}>
    <ComponentsProvider components={components}>
      <OverlayProvider {...overlay}>{children}</OverlayProvider>
    </ComponentsProvider>
  </LocaleProvider>
);
