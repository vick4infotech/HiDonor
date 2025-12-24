import { ChecklistList } from "@/components/features/checklist-list";

export default function ChecklistsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Checklists</h1>
        <p className="mt-1 text-sm text-muted-foreground">Open a checklist to update statuses and track progress.</p>
      </div>
      <ChecklistList />
    </div>
  );
}
