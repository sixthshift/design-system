import { Button } from "@sixthshift/design-system/button";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { Smartphone } from "lucide-react";
import { CentredAuth, TextLink } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Two-factor",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** the second step after a correct password, when the account
 * has two-factor on. One field for the six-digit code.
 *
 * - One field, not six boxes: it pastes, it autofills from the phone's
 *   one-time-code suggestion (`autoComplete="one-time-code"`), and it reads
 *   as one thing to a screen reader.
 * - Offer "Trust this device" here, where the friction is felt.
 * - A way out for a lost phone: recovery codes.
 */
export const TwoFactor: StoryObj = {
  name: "Two-factor",
  render: () => (
    <CentredAuth>
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
        <span className="flex size-12 items-center justify-center self-center rounded-full bg-bg-brand-subtle text-fg-on-brand-subtle">
          <Smartphone aria-hidden className="size-6" />
        </span>
        <div className="flex flex-col gap-1 text-center">
          <Heading>Enter your code</Heading>
          <Muted>Open your authenticator app and enter the 6-digit code for Acme Cloud.</Muted>
        </div>
        <FormField label="Code">
          <TextInput inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" className="text-center font-mono tracking-[0.4em]" />
        </FormField>
        <Checkbox label="Trust this device for 30 days" />
        <Button type="submit" intent="brand" className="w-full">
          Verify
        </Button>
        <Muted className="text-center">
          Lost your phone? <TextLink href="#recovery">Use a recovery code</TextLink>
        </Muted>
      </form>
    </CentredAuth>
  ),
};
