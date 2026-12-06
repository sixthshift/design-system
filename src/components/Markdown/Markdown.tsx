import { Body } from "@sixthshift/design-system/body";
import { Emphasis } from "@sixthshift/design-system/emphasis";
import { Heading } from "@sixthshift/design-system/heading";
import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import ReactMarkdown from "react-markdown";

export type MarkdownProps = {
  children: string;
  className?: string;
};

/**
 * Renders a markdown string through the design system's own typography
 * components (`Heading`, `Body`, `Emphasis`) rather than raw HTML tags, so
 * markdown content picks up the same type ramp as everything else.
 *
 * Built for short, chat/assistant-style content rather than full documents:
 * it covers headings, paragraphs, emphasis, links, lists, and code, but
 * heading levels are compressed — `#` renders as `Heading as="h3"`, `##` as
 * `Heading as="h4"`, and `###` as inline `Emphasis` rather than a heading at
 * all — and `h4`+ and tables aren't specially handled: there's no
 * `remark-gfm`, so GFM table syntax doesn't render as a table. Raw HTML
 * embedded in the source is not rendered.
 *
 * `react-markdown` is an optional peer dependency of this package — a
 * consuming app that imports `Markdown` without installing it will fail at
 * runtime.
 */
export const Markdown = React.forwardRef<HTMLDivElement, MarkdownProps>(({ children, className }, ref) => (
  <div ref={ref} className={cn("markdown flex flex-col font-reading", className)}>
    <ReactMarkdown
      components={{
        h1: ({ children }) => <Heading as="h3">{children}</Heading>,
        h2: ({ children }) => <Heading as="h4">{children}</Heading>,
        h3: ({ children }) => <Emphasis className="block">{children}</Emphasis>,
        p: ({ children }) => (
          <Body as="p" className="mt-2">
            {children}
          </Body>
        ),
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-(--markdown-link-fg) underline">
            {children}
          </a>
        ),
        ul: ({ children }) => <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">{children}</ul>,
        ol: ({ children }) => <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5">{children}</ol>,
        li: ({ children }) => <li className="text-(--markdown-fg) text-sm">{children}</li>,
        code: ({ children }) => (
          <code className="rounded-sm bg-(--markdown-code-bg) px-1.5 py-0.5 font-mono text-(--markdown-code-fg) text-xs">{children}</code>
        ),
        pre: ({ children }) => <pre className="mt-2 overflow-x-auto rounded-md bg-(--markdown-code-bg) p-3 font-mono text-xs">{children}</pre>,
      }}
    >
      {children}
    </ReactMarkdown>
  </div>
));
Markdown.displayName = "Markdown";
