"use client";

import { DEFAULT_LOCALE, type LocaleConventions, localeConventions } from "@sixthshift/design-system/date-time";
import { createContext, type PropsWithChildren, useContext, useMemo } from "react";

export type Locale = LocaleConventions & {
  /** The BCP 47 tag the app named, such as `en-GB`. Pass it to the `/date-time` formatters. */
  locale: string;
};

const LocaleContext = createContext<Locale>({ locale: DEFAULT_LOCALE, ...localeConventions(DEFAULT_LOCALE) });

export type LocaleProviderProps = PropsWithChildren<{
  /**
   * A BCP 47 locale tag, such as `en-GB` or `de-DE`. Sets the date and time
   * components' defaults (clock, date order, first day of the week) and the text
   * they show. A component's own `clockFormat`, `segmentOrder` or
   * `weekStartsOn` still wins.
   * @default "en-US"
   */
  locale?: string | undefined;
}>;

/**
 * Names the app's locale for every date and time component inside it. Usually
 * reached through `DesignSystemProvider`; render one directly to give part of a
 * page a different locale.
 */
export const LocaleProvider = ({ locale = DEFAULT_LOCALE, children }: LocaleProviderProps) => {
  const value = useMemo(() => ({ locale, ...localeConventions(locale) }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

/**
 * The locale in effect and its conventions. `en-US` when no provider names one.
 *
 * @example
 * const { locale } = useLocale();
 * formatDateShortYear(date, locale); // "5 Jan 2025" under en-GB
 */
export const useLocale = () => useContext(LocaleContext);
