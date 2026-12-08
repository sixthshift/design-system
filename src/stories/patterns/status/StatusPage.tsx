import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { ReactNode } from "react";
import { Brand } from "../auth/AuthLayout";

/**
 * The frame for a page that has nothing else to show: the brand, a mark,
 * what happened in a heading, why or what to do in a sentence, and the way
 * forward. Shared by every status page so they feel like one product.
 */
export function StatusPage({
  code,
  title,
  description,
  icon,
  children,
}: {
  code?: string;
  title: string;
  description: ReactNode;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col bg-bg-normal text-fg-normal">
      <header className="flex h-14 items-center px-6">
        <Brand />
      </header>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-bg-subtle text-fg-subtle">{icon}</span>
        <div className="flex max-w-md flex-col gap-2">
          {code && <span className="font-mono text-fg-subtle text-sm">{code}</span>}
          <Heading>{title}</Heading>
          <Muted>{description}</Muted>
        </div>
        <div className="flex flex-wrap justify-center gap-2">{children}</div>
      </div>
    </main>
  );
}
