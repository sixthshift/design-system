import { Badge } from "@sixthshift/design-system/badge";
import { BarChart } from "@sixthshift/design-system/bar-chart";
import { Body } from "@sixthshift/design-system/body";
import { Button, type ButtonIntentName, type ButtonVariantName } from "@sixthshift/design-system/button";
import { Calendar } from "@sixthshift/design-system/calendar";
import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { CheckboxGroup } from "@sixthshift/design-system/checkbox-group";
import { Code } from "@sixthshift/design-system/code";
import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { DatePicker } from "@sixthshift/design-system/date-picker";
import { DateRangePicker } from "@sixthshift/design-system/date-range-picker";
import { DateTimePicker } from "@sixthshift/design-system/datetime-picker";
import { DateTimeRangePicker } from "@sixthshift/design-system/datetime-range-picker";
import { Display } from "@sixthshift/design-system/display";
import { Emphasis } from "@sixthshift/design-system/emphasis";
import { Field } from "@sixthshift/design-system/field";
import { FileDropzone } from "@sixthshift/design-system/file-dropzone";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { HoverCard } from "@sixthshift/design-system/hover-card";
import { ImageGallery, type ImageGalleryImage } from "@sixthshift/design-system/image-gallery";
import { Input } from "@sixthshift/design-system/input";
import { Label } from "@sixthshift/design-system/label";
import { Lead } from "@sixthshift/design-system/lead";
import { LineChart } from "@sixthshift/design-system/line-chart";
import { Markdown } from "@sixthshift/design-system/markdown";
import { Message } from "@sixthshift/design-system/message";
import { Modal } from "@sixthshift/design-system/modal";
import { Mono } from "@sixthshift/design-system/mono";
import { Muted } from "@sixthshift/design-system/muted";
import { NumberStepper } from "@sixthshift/design-system/number-stepper";
import { Popover } from "@sixthshift/design-system/popover";
import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Select } from "@sixthshift/design-system/select";
import { Separator } from "@sixthshift/design-system/separator";
import { Sheet } from "@sixthshift/design-system/sheet";
import { Sparkline } from "@sixthshift/design-system/sparkline";
import { Spinner } from "@sixthshift/design-system/spinner";
import { Steps } from "@sixthshift/design-system/steps";
import { Subtitle } from "@sixthshift/design-system/subtitle";
import { Switch } from "@sixthshift/design-system/switch";
import { Tabs } from "@sixthshift/design-system/tabs";
import { TagChip } from "@sixthshift/design-system/tag-chip";
import { TagInput } from "@sixthshift/design-system/tag-input";
import { TextInline } from "@sixthshift/design-system/text-inline";
import { Textarea } from "@sixthshift/design-system/textarea";
import { TimePicker } from "@sixthshift/design-system/time-picker";
import { Timestamp } from "@sixthshift/design-system/timestamp";
import { Toast } from "@sixthshift/design-system/toast";
import { Toggle } from "@sixthshift/design-system/toggle";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { Tooltip } from "@sixthshift/design-system/tooltip";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertTriangle, Bold, CheckCircle, Italic, Underline } from "lucide-react";
import { useState } from "react";

const meta = {
  title: "Design System/Kitchen Sink",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Most of the library on one screen, composed the way an app would compose it —
built for judging the theme on real components, not reading about one at a
time. Flip the light/dark toolbar, or pick another theme from the Theme menu,
and watch everything move at once: solids, tints, borders, focus rings, charts,
overlays, corners, shadows, type. Each component's own page stays
the place to study its API.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const environmentOptions = [
  { value: "production", label: "Production" },
  { value: "staging", label: "Staging" },
  { value: "preview", label: "Preview" },
];

const notifyOptions = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push" },
];

const planOptions = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
];

const viewOptions = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

const deployments = [
  { service: "api · main", when: "2m ago", status: "Live", intent: "success" as const },
  { service: "web · main", when: "1h ago", status: "Queued", intent: "warning" as const },
  { service: "docs · main", when: "3h ago", status: "Failed", intent: "danger" as const },
];

// Typed against the closed names: Button's own prop type is deliberately open
// (consumers add variants in CSS), so a name it doesn't ship would otherwise
// render unstyled without complaint — as "soft" once did here.
type Member = { id: string; name: string; email: string; role: "Owner" | "Admin" | "Member"; status: "active" | "invited" | "suspended"; seats: number };

const members: Member[] = [
  { id: "1", name: "Mei Tanaka", email: "mei@example.com", role: "Owner", status: "active", seats: 3 },
  { id: "2", name: "Arlo Whitfield", email: "arlo@example.com", role: "Admin", status: "active", seats: 2 },
  { id: "3", name: "Zoë Okafor", email: "zoe@example.com", role: "Member", status: "invited", seats: 1 },
  { id: "4", name: "Priya Raman", email: "priya@example.com", role: "Member", status: "suspended", seats: 1 },
];

const MEMBER_STATUS = { active: "success", invited: "warning", suspended: "danger" } as const;

const memberColumns: DataTableColumn<Member>[] = [
  { id: "name", header: "Name", cell: (m) => <span className="font-medium">{m.name}</span>, sortValue: (m) => m.name },
  { id: "email", header: "Email", cell: (m) => <Mono>{m.email}</Mono> },
  { id: "role", header: "Role", cell: (m) => m.role, sortValue: (m) => m.role },
  {
    id: "status",
    header: "Status",
    cell: (m) => (
      <Badge variant="soft" intent={MEMBER_STATUS[m.status]} className="capitalize">
        {m.status}
      </Badge>
    ),
    sortValue: (m) => m.status,
  },
  { id: "seats", header: "Seats", cell: (m) => m.seats, sortValue: (m) => m.seats, align: "end", className: "tabular-nums" },
];

const onboardingSteps = [
  { label: "Account", description: "Email and password" },
  { label: "Workspace", description: "Name and members" },
  { label: "Billing", description: "Plan and payment" },
  { label: "Done", description: "Start building" },
];

const themeOptions = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

const dayOptions = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => ({ value: d.toLowerCase(), label: d }));

/** Gradient placeholders, so the gallery needs no network and follows no theme. */
const photo = (label: string, from: string, to: string): ImageGalleryImage => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><text x="400" y="240" font-family="sans-serif" font-size="56" text-anchor="middle" fill="#ffffff">${label}</text></svg>`;
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: `${label}, a placeholder photo` };
};

const gallery = [photo("Studio", "#4b6cb7", "#182848"), photo("Garden", "#56ab2f", "#a8e063"), photo("Harbour", "#ee9ca7", "#ffdde1")];

const releaseNotes = `### What's new in 2.4

Deploys now **roll back automatically** when a health check fails, and the
dashboard shows *why*. Read the [migration guide](https://example.com) first.

- Faster cold starts on the \`api\` service
- Preview links for every pull request
- Audit log export to CSV`;

const BUTTON_VARIANTS = ["solid", "outline", "ghost"] as const satisfies readonly ButtonVariantName[];
const BUTTON_INTENTS = ["brand", "neutral", "success", "warning", "danger"] as const satisfies readonly ButtonIntentName[];

const KitchenSink = () => {
  const [environment, setEnvironment] = useState("production");
  const [channels, setChannels] = useState(["email"]);
  const [plan, setPlan] = useState("pro");
  const [view, setView] = useState("week");
  const [tags, setTags] = useState(["design-system", "q3"]);
  const [search, setSearch] = useState("");
  const [autoDeploy, setAutoDeploy] = useState(true);
  const [date, setDate] = useState<`${number}-${number}-${number}` | undefined>("2026-08-13");
  const [month, setMonth] = useState("2026-08-01" as `${number}-${number}-${number}`);
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [step, setStep] = useState(1);
  const [appTheme, setAppTheme] = useState("system");
  const [days, setDays] = useState(["mon", "wed", "fri"]);
  const [seats, setSeats] = useState(5);
  const [servings, setServings] = useState(1.5);
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);

  return (
    // <main>, not <div>: Card renders a <header> per card, and a <header>
    // outside main/section scope is a banner landmark — a dozen cards means a
    // dozen banners and axe fails on landmark uniqueness.
    <main className="min-h-screen bg-bg-normal p-6 text-fg-normal sm:p-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        {/* Masthead */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Heading>Kitchen sink</Heading>
            <Muted>Every family of component on one surface — flip light and dark and watch it all move.</Muted>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" intent="neutral">
              Docs
            </Button>
            <Button variant="outline" intent="neutral">
              Roll back
            </Button>
            <Button intent="brand">Deploy</Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Buttons */}
          <Card title="Buttons" headerAction={<Badge intent="brand">intent × variant</Badge>}>
            <div className="flex flex-col gap-2">
              {BUTTON_VARIANTS.map((variant) => (
                <div key={variant} className="flex flex-wrap items-center gap-2">
                  {BUTTON_INTENTS.map((intent) => (
                    <Button key={intent} size="sm" variant={variant} intent={intent}>
                      {intent}
                    </Button>
                  ))}
                </div>
              ))}
              <Separator className="my-2" />
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" loading>
                  Saving
                </Button>
                <Button size="sm" disabled>
                  Disabled
                </Button>
                <Button size="sm" inline intent="brand">
                  Link button
                </Button>
                <Spinner size="sm" aria-label="Loading" />
                <ToggleGroup type="single" value={view} onValueChange={setView} options={viewOptions} size="sm" aria-label="Calendar view" name="view" />
              </div>
            </div>
          </Card>

          {/* Status & feedback */}
          <Card title="Status & feedback">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge intent="success">Live</Badge>
                <Badge intent="warning" variant="soft">
                  Queued
                </Badge>
                <Badge intent="danger" variant="outline">
                  Failed
                </Badge>
                <Badge intent="neutral" variant="soft">
                  Draft
                </Badge>
                <TagChip tag="release" />
                <TagChip tag="hotfix" onRemove={() => {}} />
              </div>
              <Message intent="success" title="Deploy complete" size="sm">
                api · main is live in production.
              </Message>
              <Message intent="warning" title="Certificate expiring" size="sm">
                staging.example.com renews in 6 days.
              </Message>
              <Toast standalone={false} intent="success" title="Saved" icon={<CheckCircle />} onClose={() => {}}>
                Your changes were saved.
              </Toast>
              <Toast standalone={false} intent="danger" title="Build failed" icon={<AlertTriangle />} action="Retry" onAction={() => {}} onClose={() => {}}>
                2 type errors on docs · main.
              </Toast>
              <ProgressBar completed={6} total={8} label="Rollout" showFraction />
            </div>
          </Card>

          {/* Forms */}
          <Card title="Forms">
            <div className="flex flex-col gap-4">
              <FormField label="Project name" description="Shown on the public status page." required>
                <Input placeholder="acme-website" />
              </FormField>
              <FormField label="Environment">
                <Select aria-label="Environment" value={environment} onValueChange={setEnvironment} options={environmentOptions} name="environment" />
              </FormField>
              <FormField label="Deploy hook" feedback={{ intent: "danger", message: "That URL is not reachable." }}>
                <Input placeholder="https://hooks.example.com/deploy" />
              </FormField>
              <FormField label="Release notes">
                <Textarea placeholder="What changed?" rows={2} />
              </FormField>
              <FormField label="Tags">
                <TagInput value={tags} onValueChange={setTags} name="tags" />
              </FormField>
              <SearchInput aria-label="Search deployments" placeholder="Search deployments…" value={search} onValueChange={setSearch} />
              <div className="flex flex-wrap items-center gap-6">
                <Switch checked={autoDeploy} onCheckedChange={setAutoDeploy} label="Auto-deploy" />
                <Checkbox defaultChecked label="Notify on failure" />
              </div>
              <CheckboxGroup value={channels} onValueChange={setChannels} options={notifyOptions} aria-label="Notification channels" />
              <RadioButtonGroup value={plan} onValueChange={setPlan} options={planOptions} aria-label="Plan" />
            </div>
          </Card>

          {/* Dates */}
          <Card title="Dates & times">
            <div className="flex flex-col gap-4">
              <FormField label="Launch date">
                <DatePicker />
              </FormField>
              <Separator />
              <Calendar mode="single" value={date} onSelect={setDate} month={month} onMonthChange={setMonth} />
            </div>
          </Card>

          {/* Data */}
          <Card title="Deployments" headerAction={<Timestamp>2m ago</Timestamp>}>
            <Tabs
              items={[
                { value: "recent", label: "Recent", content: <span className="sr-only">Recent deployments are listed below.</span> },
                { value: "failed", label: "Failed", badge: 1, content: <span className="sr-only">One failed deployment.</span> },
              ]}
              defaultValue="recent"
            >
              <Tabs.List />
              <Tabs.Panels />
            </Tabs>
            <ul className="mt-3 flex list-none flex-col gap-0 p-0">
              {deployments.map((row) => (
                <li key={row.service} className="flex items-center justify-between border-border-subtle border-b py-2 last:border-b-0">
                  <div className="flex items-center gap-3">
                    <Badge intent={row.intent} variant="soft">
                      {row.status}
                    </Badge>
                    <Body className="m-0">{row.service}</Body>
                  </div>
                  <Muted>{row.when}</Muted>
                </li>
              ))}
            </ul>
            <Separator className="my-3" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Region" layout="row" mono={false}>
                ap-southeast-2
              </Field>
              <Field label="Build" layout="row">
                a91f4c2
              </Field>
            </div>
          </Card>

          {/* Charts */}
          <Card title="Charts">
            <div className="flex flex-col gap-4">
              <LineChart
                series={[
                  {
                    name: "Sessions",
                    data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, i) => ({ label, value: [12, 18, 14, 22, 19, 27, 24][i] as number })),
                  },
                ]}
                height={120}
                aria-label="Sessions over the last seven days"
              />
              <BarChart
                data={[
                  { label: "api", value: 34 },
                  { label: "web", value: 21 },
                  { label: "docs", value: 9 },
                ]}
                showValues
              />
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-2">
                  <Sparkline data={[3, 5, 4, 8, 6, 7, 9]} color="var(--fg-success)" fillArea />
                  <Muted>uptime</Muted>
                </span>
                <span className="flex items-center gap-2">
                  <Sparkline data={[12, 9, 11, 8, 9, 7, 8]} color="var(--fg-danger)" fillArea />
                  <Muted>errors</Muted>
                </span>
              </div>
            </div>
          </Card>

          {/* Team table */}
          <Card
            title="Team"
            headerAction={
              <Badge intent="neutral" variant="soft">
                {members.length} members
              </Badge>
            }
            className="lg:col-span-2"
          >
            <DataTable
              columns={memberColumns}
              rows={members}
              getRowId={(m) => m.id}
              caption="Workspace members"
              defaultSort={{ columnId: "name", direction: "asc" }}
              onRowClick={setMember}
            />
          </Card>

          {/* Onboarding */}
          <Card title="Onboarding">
            <div className="flex flex-col gap-4">
              <Steps aria-label="Workspace setup" steps={onboardingSteps} current={step} onStepClick={setStep} />
              <TextInline gap="sm" className="justify-end">
                <Button variant="ghost" intent="neutral" size="sm" disabled={step === 0} onClick={() => setStep((n) => Math.max(0, n - 1))}>
                  Back
                </Button>
                <Button
                  size="sm"
                  intent="brand"
                  disabled={step === onboardingSteps.length - 1}
                  onClick={() => setStep((n) => Math.min(onboardingSteps.length - 1, n + 1))}
                >
                  Continue
                </Button>
              </TextInline>
            </div>
          </Card>

          {/* Surfaces: the three card treatments side by side */}
          <Card title="Cards">
            <div className="grid grid-cols-2 gap-3">
              <Card size="sm">
                <Muted>Flat</Muted>
                <Heading as="h3" className="text-2xl">
                  1,284
                </Heading>
                <Muted>visits today</Muted>
              </Card>
              <Card size="sm" variant="elevated">
                <Muted>Elevated</Muted>
                <Heading as="h3" className="text-2xl">
                  98.9%
                </Heading>
                <Muted>uptime</Muted>
              </Card>
              <Card size="sm" variant="placeholder" className="col-span-2">
                <div className="flex flex-col items-center gap-2 py-2 text-center">
                  <Muted>No widgets yet. Placeholder for an empty slot.</Muted>
                  <Button size="sm" variant="outline" intent="neutral">
                    Add widget
                  </Button>
                </div>
              </Card>
            </div>
          </Card>

          {/* Preferences */}
          <Card title="Preferences">
            <div className="flex flex-col gap-4">
              <FormField label="Appearance">
                <RadioButtonGroup
                  appearance="segmented"
                  orientation="horizontal"
                  value={appTheme}
                  onValueChange={setAppTheme}
                  options={themeOptions}
                  aria-label="Appearance"
                />
              </FormField>
              <FormField label="Working days">
                <CheckboxGroup
                  appearance="separate"
                  orientation="horizontal"
                  value={days}
                  onValueChange={setDays}
                  options={dayOptions}
                  aria-label="Working days"
                />
              </FormField>
              <div className="flex flex-wrap items-end gap-6">
                <FormField label="Seats">
                  <NumberStepper aria-label="Seats" value={seats} onValueChange={setSeats} min={1} max={50} />
                </FormField>
                <FormField label="Servings">
                  <NumberStepper aria-label="Servings" value={servings} onValueChange={setServings} min={0.5} max={12} step={0.5} />
                </FormField>
              </div>
              <FormField label="Signature style">
                <TextInline gap="sm">
                  <Toggle variant="outline" pressed={bold} onPressedChange={setBold} aria-label="Bold" iconOnly>
                    <Bold />
                  </Toggle>
                  <Toggle variant="outline" pressed={italic} onPressedChange={setItalic} aria-label="Italic" iconOnly>
                    <Italic />
                  </Toggle>
                  <Toggle variant="outline" pressed={underline} onPressedChange={setUnderline} aria-label="Underline" iconOnly>
                    <Underline />
                  </Toggle>
                </TextInline>
              </FormField>
            </div>
          </Card>

          {/* Uploads & media */}
          <Card title="Uploads & media">
            <div className="flex flex-col gap-4">
              <FileDropzone label="Add photos" hint="PNG or JPG, up to 5 MB" maxSize={5 * 1024 * 1024} accept="image/png,image/jpeg" onFilesChange={() => {}} />
              <ImageGallery label="Office photos" images={gallery} ratio="landscape" indicator="thumbnails" />
            </div>
          </Card>

          {/* Scheduling */}
          <Card title="Scheduling" className="lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Trip dates">
                <DateRangePicker />
              </FormField>
              <FormField label="Daily standup">
                <TimePicker />
              </FormField>
              <FormField label="Release at">
                <DateTimePicker />
              </FormField>
              {/* Full row: the range picker has a fixed minimum width (two date-time
                  fields side by side) and does not shrink below it. */}
              <FormField label="Maintenance window" className="sm:col-span-2">
                <DateTimeRangePicker />
              </FormField>
            </div>
          </Card>

          {/* Article: the typography ramp, and Markdown in the reading font */}
          <Card title="Article" className="lg:col-span-2">
            <article className="flex max-w-prose flex-col gap-3">
              <Caption>Engineering · 4 min read</Caption>
              <Display>Shipping without fear</Display>
              <Lead>How automatic rollbacks changed the way the team deploys.</Lead>
              <Subtitle>By Mei Tanaka</Subtitle>
              <Separator />
              <Markdown>{releaseNotes}</Markdown>
              <Body className="m-0">
                Run <Code>deploy --dry-run</Code> to preview. <Emphasis>Nothing ships</Emphasis> until checks pass.
              </Body>
              <Label htmlFor="article-feedback">Was this helpful?</Label>
              <Input id="article-feedback" placeholder="Tell us more" />
            </article>
          </Card>

          {/* Overlays */}
          <Card title="Overlays" className="lg:col-span-2">
            <div className="flex flex-wrap items-center gap-3">
              <Tooltip>
                <Tooltip.Trigger asChild>
                  <Button variant="outline" intent="neutral" size="sm">
                    Tooltip
                  </Button>
                </Tooltip.Trigger>
                <Tooltip.Body>Deployed from main at 09:41.</Tooltip.Body>
              </Tooltip>

              <Popover>
                <Popover.Trigger asChild>
                  <Button variant="outline" intent="neutral" size="sm">
                    Popover
                  </Button>
                </Popover.Trigger>
                <Popover.Body aria-label="Quick settings" className="flex w-64 flex-col gap-3">
                  <SectionTitle>Quick settings</SectionTitle>
                  <Switch defaultChecked label="Protect production" />
                  <Popover.Close asChild>
                    <Button size="sm" intent="brand">
                      Done
                    </Button>
                  </Popover.Close>
                </Popover.Body>
              </Popover>

              <HoverCard>
                <HoverCard.Trigger>
                  <Button variant="outline" intent="neutral" size="sm">
                    Hover card
                  </Button>
                </HoverCard.Trigger>
                <HoverCard.Content className="w-64">
                  <div className="flex flex-col gap-1">
                    <Body className="m-0 font-medium">api · main</Body>
                    <Muted>Last deployed 2 minutes ago by CI.</Muted>
                  </div>
                </HoverCard.Content>
              </HoverCard>

              <Button variant="outline" intent="neutral" size="sm" onClick={() => setModalOpen(true)}>
                Modal
              </Button>
              <Button variant="outline" intent="neutral" size="sm" onClick={() => setSheetOpen(true)}>
                Sheet
              </Button>
              <Button variant="outline" intent="neutral" size="sm" onClick={() => setBottomSheetOpen(true)}>
                Bottom sheet
              </Button>
            </div>

            {modalOpen && (
              <Modal onOpenChange={setModalOpen} closable size="sm">
                <Modal.Header>Confirm deploy</Modal.Header>
                <Modal.Body>
                  <div className="flex flex-col gap-3">
                    <Body className="m-0">Deploy api · main to production? The palette applies in here too.</Body>
                    <FormField label="Confirm environment">
                      <Select aria-label="Confirm environment" options={environmentOptions} defaultValue="production" />
                    </FormField>
                  </div>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="ghost" intent="neutral" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button intent="brand" onClick={() => setModalOpen(false)}>
                    Deploy
                  </Button>
                </Modal.Footer>
              </Modal>
            )}

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen} closable size="sm">
              <Sheet.Header>Deployment detail</Sheet.Header>
              <Sheet.Body>
                <div className="flex flex-col gap-3">
                  <Field label="Service">api · main</Field>
                  <Field label="Status" mono={false}>
                    <Badge intent="success">Live</Badge>
                  </Field>
                  <Message intent="neutral" size="sm">
                    Sheets stay non-modal — the page behind remains interactive.
                  </Message>
                </div>
              </Sheet.Body>
            </Sheet>

            <Sheet open={bottomSheetOpen} onOpenChange={setBottomSheetOpen} side="bottom" closable>
              <Sheet.Header>Share deployment</Sheet.Header>
              <Sheet.Body>
                <div className="flex flex-col gap-3">
                  <FormField label="Invite by email">
                    <Input placeholder="name@example.com" />
                  </FormField>
                  <Checkbox label="Can redeploy" />
                </div>
              </Sheet.Body>
            </Sheet>

            <Sheet open={member !== null} onOpenChange={(open) => !open && setMember(null)} closable size="sm">
              <Sheet.Header>{member?.name}</Sheet.Header>
              <Sheet.Body>
                {member && (
                  <div className="flex flex-col gap-3">
                    <Field label="Email">{member.email}</Field>
                    <Field label="Role" mono={false}>
                      {member.role}
                    </Field>
                    <Field label="Status" mono={false}>
                      <Badge intent={MEMBER_STATUS[member.status]} variant="soft" className="capitalize">
                        {member.status}
                      </Badge>
                    </Field>
                  </div>
                )}
              </Sheet.Body>
            </Sheet>
          </Card>
        </div>
      </div>
    </main>
  );
};

/**
 * One dense, app-shaped surface: masthead, button matrix, status column, a
 * full form, dates, a data list, charts, a team table, onboarding steps,
 * preferences, uploads and media, scheduling with every picker, an article
 * through the whole typography ramp and Markdown, the three card treatments,
 * and every overlay including a bottom sheet. Nothing here is the reference
 * for a component's API: it exists so a theme can be judged against the
 * whole system at once.
 */
export const Everything: Story = {
  render: () => <KitchenSink />,
};
