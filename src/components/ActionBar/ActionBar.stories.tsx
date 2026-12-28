import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { type ReactNode, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { ActionBar } from "./ActionBar";

const meta: Meta<typeof ActionBar> = {
  title: "Components/Layout & text/ActionBar",
  component: ActionBar,
  parameters: { layout: "padded", docs: { subtitle: "Keeps a page's actions in reach at the bottom while it scrolls" } },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ActionBar>;

/** Stands in for a page too long for the screen. */
function Page({ children, className = "w-full max-w-lg" }: { children: ReactNode; className?: string }) {
  return <div className={`${className} h-80 overflow-y-auto rounded-lg border border-border-normal`}>{children}</div>;
}

const FIELDS = ["Name", "Email", "Phone", "Street", "Suburb", "Postcode", "Notes"];

/** Scroll the page: the bar stays, then rests after the last field. Tab through the fields and none ends up underneath it. */
export const Default: Story = {
  render: () => (
    <Page>
      <div className="flex flex-col gap-4 p-4">
        {FIELDS.map((label) => (
          <FormField key={label} label={label}>
            <TextInput />
          </FormField>
        ))}
      </div>
      <ActionBar aria-label="Checkout" message={<strong>Total $84.00</strong>}>
        <Button intent="brand">Checkout</Button>
      </ActionBar>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("region", { name: "Checkout" });
    for (const label of FIELDS) {
      const field = canvas.getByLabelText(label);
      field.focus();
      await waitFor(() => expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.getBoundingClientRect().top));
    }
  },
};

const ORDER = [
  { name: "Lemon tart", note: "Serves 8", price: "$42.00" },
  { name: "Chocolate fudge cake", note: "Serves 12, no nuts", price: "$68.00" },
  { name: "Candles", note: "Pack of 10", price: "$6.00" },
];

/**
 * A whole page: the bar spans the screen, and its side padding lines the total
 * and button up with the column above. Scroll to the end and it settles below
 * the last card.
 */
export const FullScreen: Story = {
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "560px" } } },
  render: () => (
    <div className="min-h-screen bg-bg-normal text-fg-normal">
      <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10">
        <div className="flex flex-col gap-1">
          <Heading>Checkout</Heading>
          <Muted>Pickup on Saturday, 10am to 12pm.</Muted>
        </div>
        <Card title="Your order">
          <ul className="flex flex-col gap-4">
            {ORDER.map((item) => (
              <li key={item.name} className="flex items-baseline justify-between gap-4">
                <span className="flex flex-col">
                  {item.name}
                  <Muted>{item.note}</Muted>
                </span>
                {item.price}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Your details">
          <div className="flex flex-col gap-4">
            {["Name", "Email", "Phone"].map((label) => (
              <FormField key={label} label={label}>
                <TextInput />
              </FormField>
            ))}
          </div>
        </Card>
        <Card title="Billing address">
          <div className="flex flex-col gap-4">
            {["Street", "Suburb", "Postcode"].map((label) => (
              <FormField key={label} label={label}>
                <TextInput />
              </FormField>
            ))}
          </div>
        </Card>
      </main>
      <ActionBar
        aria-label="Checkout"
        className="px-[max(1rem,calc(50%-20rem))]"
        message={
          <span className="flex flex-col">
            <Muted>3 items</Muted>
            <strong className="text-base">$116.00</strong>
          </span>
        }
      >
        <Button variant="ghost" intent="neutral">
          Back to cart
        </Button>
        <Button intent="brand">Place order</Button>
      </ActionBar>
    </div>
  ),
};

const SECTIONS = {
  "Your details": ["Name", "Email", "Phone"],
  Address: ["Street", "Suburb", "Postcode", "Country"],
};
const PROFILE = Object.values(SECTIONS).flat();

/**
 * `floating`, because it comes and goes: edit a field and it appears, with
 * Discard and Save.
 *
 * It stays mounted and hidden until then, so a screen reader announces it, and
 * it scrolls the field being typed in clear as it arrives. Save submits the
 * form; Discard is `type="button"`, or it would submit too.
 */
export const UnsavedChanges: Story = {
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "560px" } } },
  render: () => {
    const [saved, setSaved] = useState<Record<string, string>>({});
    const [draft, setDraft] = useState(saved);
    const [saving, setSaving] = useState(false);
    const dirty = PROFILE.some((label) => (draft[label] ?? "") !== (saved[label] ?? ""));
    return (
      <div className="min-h-screen bg-bg-normal text-fg-normal">
        <form
          className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10"
          onSubmit={(event) => {
            event.preventDefault();
            setSaving(true);
            setTimeout(() => {
              setSaved(draft);
              setSaving(false);
            }, 600);
          }}
        >
          <Heading>Edit profile</Heading>
          {Object.entries(SECTIONS).map(([title, labels]) => (
            <Card key={title} title={title}>
              <div className="flex flex-col gap-4">
                {labels.map((label) => (
                  <FormField key={label} label={label}>
                    <TextInput value={draft[label] ?? ""} onChange={(event) => setDraft({ ...draft, [label]: event.target.value })} />
                  </FormField>
                ))}
              </div>
            </Card>
          ))}
          <ActionBar variant="floating" role="status" className={dirty ? "animate-slide-up-in" : "hidden"} message={dirty && "You have unsaved changes"}>
            {dirty && (
              <>
                <Button type="button" variant="ghost" intent="neutral" disabled={saving} onClick={() => setDraft(saved)}>
                  Discard
                </Button>
                <Button type="submit" intent="brand" loading={saving}>
                  Save
                </Button>
              </>
            )}
          </ActionBar>
        </form>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Postcode");
    // Rest the field just inside the bottom of the screen, where the bar will land.
    field.focus();
    window.scrollBy(0, field.getBoundingClientRect().bottom - window.innerHeight + 8);
    await userEvent.keyboard("3000");
    const bar = canvas.getByRole("status");
    await waitFor(() => expect(bar).toBeVisible());
    await Promise.all(bar.getAnimations().map((animation) => animation.finished));
    await waitFor(() => expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.getBoundingClientRect().top));
    await userEvent.click(canvas.getByRole("button", { name: "Discard" }));
    await expect(field).toHaveValue("");
    await expect(canvas.queryByRole("button", { name: "Save" })).toBeNull();
  },
};

/** `docked` is part of the page; `floating` sits over it. */
export const Variants: Story = {
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-8">
      <ActionBar message="Total $84.00">
        <Button intent="brand">Checkout</Button>
      </ActionBar>
      <ActionBar variant="floating" message="3 selected">
        <Button variant="ghost" intent="neutral">
          Clear
        </Button>
        <Button intent="danger">Delete 3</Button>
      </ActionBar>
    </div>
  ),
};

/** The same bar doing different jobs. The page decides what it says and which buttons it has. */
export const Uses: Story = {
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <ActionBar message="Step 2 of 4">
        <Button variant="ghost" intent="neutral">
          Back
        </Button>
        <Button intent="brand">Next</Button>
      </ActionBar>
      <ActionBar message="Expense from Priya Nair, $210.40">
        <Button variant="outline" intent="danger">
          Reject
        </Button>
        <Button intent="brand">Approve</Button>
      </ActionBar>
      <ActionBar message={<Muted>Choose a pickup time to continue.</Muted>}>
        <Button intent="brand" disabled>
          Add order
        </Button>
      </ActionBar>
      <ActionBar message="Unsaved changes">
        <Button variant="ghost" intent="neutral">
          Preview
        </Button>
        <Button variant="ghost" intent="neutral">
          Cancel
        </Button>
        <Button intent="brand">Save recipe</Button>
      </ActionBar>
    </div>
  ),
};

/** On a phone, a long message takes its own line. With one main action, `flex-1` on the button fills the width. */
export const Phone: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <ActionBar message="Expense from Priya Nair, $210.40">
        <Button variant="outline" intent="danger">
          Reject
        </Button>
        <Button intent="brand">Approve</Button>
      </ActionBar>
      <ActionBar>
        <Button intent="brand" size="xl" className="flex-1">
          Start cooking
        </Button>
      </ActionBar>
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("action-bar");
