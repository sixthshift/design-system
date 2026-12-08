import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { Select } from "@sixthshift/design-system/select";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Forms/Create",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** making one new thing with a handful of fields: a project, a
 * customer, an API key. One card, one column, the primary button last.
 *
 * - **One column.** People read forms top to bottom; two columns of fields
 *   get filled in the wrong order.
 * - **Required fields only**, unless an optional one is common. Mark the
 *   optional ones, not the required ones, when most are required.
 * - **Cancel and Create at the end**, Create on the right and the only brand
 *   button. Disable it until the form can be submitted.
 */
export const Create: StoryObj = {
  name: "Create",
  render: () => {
    const [name, setName] = useState("");
    return (
      <AppFrame current="projects">
        <div className="flex max-w-2xl flex-col gap-6">
          <div className="flex flex-col gap-1">
            <Heading>New project</Heading>
            <Muted>Deploy a repository to its own URL.</Muted>
          </div>
          <Card>
            <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
              <FormField label="Project name" description="Lowercase letters, numbers and dashes. It becomes the URL.">
                <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="acme-website" />
              </FormField>
              <FormField label="Framework">
                <Select
                  defaultValue="next"
                  options={[
                    { value: "next", label: "Next.js" },
                    { value: "astro", label: "Astro" },
                    { value: "static", label: "Static files" },
                  ]}
                />
              </FormField>
              <FormField label="Description (optional)">
                <Textarea rows={3} />
              </FormField>
              <div className="flex justify-end gap-2">
                <Button variant="ghost" intent="neutral">
                  Cancel
                </Button>
                <Button type="submit" intent="brand" disabled={name.trim() === ""}>
                  Create project
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </AppFrame>
    );
  },
};
