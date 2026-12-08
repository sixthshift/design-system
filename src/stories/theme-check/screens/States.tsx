import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { DataTable } from "@sixthshift/design-system/data-table";
import { DatePicker } from "@sixthshift/design-system/date-picker";
import { FileDropzone } from "@sixthshift/design-system/file-dropzone";
import { FormField } from "@sixthshift/design-system/form-field";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { NumberStepper } from "@sixthshift/design-system/number-stepper";
import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import { Select } from "@sixthshift/design-system/select";
import { Skeleton } from "@sixthshift/design-system/skeleton";
import { Spinner } from "@sixthshift/design-system/spinner";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import { environmentOptions, memberColumns } from "../fixtures";
import { Screen } from "../Screen";

/**
 * App moments rather than component states. Each component's own stories
 * show its disabled or invalid look in isolation; the question here is
 * whether those looks agree when they meet on one screen. Does an invalid
 * Select read as invalid next to an invalid TextInput? Does a read-only record
 * look like a record, or like a broken form? Does an empty workspace still
 * look designed?
 */
export function StatesScreen() {
  return (
    <Screen title="States" description="Moments an app spends a lot of time in: a failed submit, a read-only record, loading, empty.">
      <Card title="Failed submit">
        <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
          <Message intent="danger" title="3 fields need attention" size="sm">
            Fix them and submit again.
          </Message>
          <FormField label="Project name" feedback={{ intent: "danger", message: "That name is taken." }}>
            <TextInput defaultValue="acme" />
          </FormField>
          <FormField label="Environment" feedback={{ intent: "danger", message: "Choose where to deploy." }}>
            <Select aria-label="Environment" options={environmentOptions} />
          </FormField>
          <FormField label="Go-live date" feedback={{ intent: "danger", message: "Pick a date after today." }}>
            <DatePicker />
          </FormField>
          <FormField label="Notes" feedback={{ intent: "warning", message: "Notes are visible to everyone in the workspace." }}>
            <Textarea defaultValue="Ping Mei before the cutover." rows={2} />
          </FormField>
          <Checkbox label="I've read the deploy checklist" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" intent="neutral">
              Cancel
            </Button>
            <Button type="submit">Submit</Button>
          </div>
        </form>
      </Card>

      <Card title="Read-only record">
        <div className="flex flex-col gap-4">
          <Muted>Locked by your organisation. Fields show their values but can't be changed.</Muted>
          <FormField label="Project name">
            <TextInput defaultValue="acme-website" readOnly />
          </FormField>
          <FormField label="Region">
            <TextInput defaultValue="ap-southeast-2" disabled />
          </FormField>
          <FormField label="Environment">
            <Select aria-label="Environment" options={environmentOptions} defaultValue="production" disabled />
          </FormField>
          <FormField label="Instances">
            <NumberStepper aria-label="Instances" defaultValue={3} disabled />
          </FormField>
          <div className="flex flex-wrap items-center gap-6">
            <Switch label="Auto-deploy" defaultChecked disabled />
            <Checkbox label="Notify on failure" defaultChecked disabled />
          </div>
          <div className="flex justify-end">
            <Button disabled>Save</Button>
          </div>
        </div>
      </Card>

      <Card title="Loading">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Spinner aria-label="Loading deployments" />
            <Muted>Fetching deployments…</Muted>
          </div>
          <section aria-busy="true" aria-label="Activity, loading" className="flex items-center gap-3">
            <Skeleton circle className="size-8" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </section>
          <ProgressBar completed={3} total={8} label="Building" showFraction />
          <FileDropzone label="Uploading 2 photos…" loading onFilesAccepted={() => {}} size="sm" />
          <div className="flex justify-end gap-2">
            <Button variant="outline" intent="neutral" disabled>
              Cancel
            </Button>
            <Button loading>Deploying</Button>
          </div>
        </div>
      </Card>

      <Card title="Empty workspace">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Muted>Members</Muted>
            <Badge intent="neutral" variant="soft">
              0
            </Badge>
          </div>
          <DataTable
            columns={memberColumns}
            rows={[]}
            getRowId={(m) => m.id}
            caption="Workspace members"
            empty={
              <div className="flex flex-col items-center gap-2 py-4">
                <Muted>No one here yet.</Muted>
                <Button size="sm" variant="outline" intent="neutral">
                  Invite someone
                </Button>
              </div>
            }
          />
          <ProgressBar completed={0} total={0} label="Onboarding" showFraction />
          <Card size="sm" variant="placeholder">
            <div className="flex flex-col items-center gap-2 py-2 text-center">
              <Muted>Your first deploy will show up here.</Muted>
              <Button size="sm">Deploy now</Button>
            </div>
          </Card>
        </div>
      </Card>
    </Screen>
  );
}
