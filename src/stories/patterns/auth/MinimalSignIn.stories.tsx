import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { CentredAuth, TextLink } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Minimal sign in",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** sign-in should stay out of the way: an internal tool, an
 * admin console, a product people open every day. The centred card, no
 * brand panel, nothing to read.
 *
 * - Two fields and one button. "Forgot password?" under the password.
 * - The same card shape carries every other auth step, so the flow feels
 *   like one place.
 */
export const MinimalSignIn: StoryObj = {
  name: "Minimal sign in",
  render: () => (
    <CentredAuth>
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
        <Heading>Sign in</Heading>
        <FormField label="Email">
          <TextInput type="email" autoComplete="email" />
        </FormField>
        <div className="flex flex-col gap-1.5">
          <FormField label="Password">
            <TextInput type="password" autoComplete="current-password" />
          </FormField>
          <span className="self-end text-sm">
            <TextLink href="#forgot">Forgot password?</TextLink>
          </span>
        </div>
        <Button type="submit" intent="brand" className="w-full">
          Sign in
        </Button>
        <Muted className="text-center">
          New here? <TextLink href="#sign-up">Create an account</TextLink>
        </Muted>
      </form>
    </CentredAuth>
  ),
};
