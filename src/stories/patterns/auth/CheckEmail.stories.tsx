import { Button } from "@sixthshift/design-system/button";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { MailCheck } from "lucide-react";
import { CentredAuth, TextLink } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Check your email",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Check your email**: the step people land on and wonder if it worked.
 * Name the address it went to, and give them a way out if it didn't arrive.
 * Don't confirm whether an account exists for that address: say the same
 * thing either way.
 */
export const CheckEmail: StoryObj = {
  name: "Check your email",
  render: () => (
    <CentredAuth>
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-bg-brand-subtle text-fg-on-brand-subtle">
          <MailCheck aria-hidden className="size-6" />
        </span>
        <div className="flex flex-col gap-1">
          <Heading>Check your email</Heading>
          <Muted>If there's an account for mei@acme.example, a reset link is on its way. It works for 30 minutes.</Muted>
        </div>
        <Button variant="outline" intent="neutral" className="w-full">
          Resend the link
        </Button>
        <Muted>
          <TextLink href="#sign-in">Back to sign in</TextLink>
        </Muted>
      </div>
    </CentredAuth>
  ),
};
