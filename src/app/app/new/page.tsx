import { NewWorkflowWizard } from "@/components/features/new-workflow-wizard";

export default function NewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New workflow</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Step-by-step: intake → docs → proposal & checklist.
        </p>
      </div>
      <NewWorkflowWizard />
    </div>
  );
}
