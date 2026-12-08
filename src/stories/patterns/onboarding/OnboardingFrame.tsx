import { Button } from "@sixthshift/design-system/button";
import type { ReactNode } from "react";
import { Brand } from "../auth/AuthLayout";

/** The focused frame onboarding runs in: the brand, an optional Skip, and nothing else to wander off to. */
export function OnboardingFrame({ children, onSkip }: { children: ReactNode; onSkip?: () => void }) {
  return (
    <main className="flex min-h-screen flex-col bg-bg-subtle text-fg-normal">
      <header className="flex h-14 items-center justify-between border-border-normal border-b bg-bg-surface px-4">
        <Brand />
        {onSkip && (
          <Button variant="ghost" intent="neutral" size="sm" onClick={onSkip}>
            Skip setup
          </Button>
        )}
      </header>
      <div className="flex flex-1 items-start justify-center p-6 sm:p-10">{children}</div>
    </main>
  );
}
