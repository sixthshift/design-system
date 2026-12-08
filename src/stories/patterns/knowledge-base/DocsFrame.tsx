import { Avatar } from "@sixthshift/design-system/avatar";
import { Button } from "@sixthshift/design-system/button";
import { Separator } from "@sixthshift/design-system/separator";
import { Plus, Search } from "lucide-react";
import type { ReactNode } from "react";
import { Brand } from "../auth/AuthLayout";

/**
 * The knowledge base around each page: the brand, the word "Docs" so people
 * know which part of the product they're in, search from anywhere (⌘K), a way
 * to write a new page, and who's signed in.
 *
 * Its own frame rather than AppFrame because a knowledge base brings its own
 * navigation, the page tree, and two sidebars of navigation side by side
 * would leave no room to read.
 *
 * Scenery, like AppFrame: copy the page inside `<main>`.
 */
export function DocsFrame({ children, onSearch }: { children: ReactNode; onSearch?: () => void }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg-normal text-fg-normal">
      <header className="flex h-14 items-center gap-3 border-border-normal border-b bg-bg-surface px-4 sm:px-6">
        <a href="#docs" className="focus-visible:focus-ring flex items-center gap-3 rounded-md">
          <Brand />
          <Separator orientation="vertical" className="h-5" />
          <span className="text-fg-subtle text-sm">Docs</span>
        </a>
        <span className="ms-auto flex items-center gap-2">
          <Button variant="outline" intent="neutral" size="sm" onClick={onSearch} className="not-narrow:w-56 not-narrow:justify-start">
            <Search aria-hidden />
            <span className="narrow:sr-only">Search</span>
            <kbd aria-hidden className="ms-auto narrow:hidden font-mono text-fg-subtle text-xs">
              ⌘K
            </kbd>
          </Button>
          <Button variant="outline" intent="neutral" size="sm">
            <Plus aria-hidden />
            {/* On a phone the icon carries it: the brand and "Docs" need the room. */}
            <span className="narrow:sr-only">New Page</span>
          </Button>
          <Avatar name="Mei Tanaka" size="sm" />
        </span>
      </header>
      <main className="flex-1 px-4 py-8 sm:px-10 sm:py-10">{children}</main>
    </div>
  );
}
