import { DocLibraryManager } from "@/components/features/doc-library";

export default function LibraryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Docs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage the reusable documents your NGO will cite in proposals.
        </p>
      </div>
      <DocLibraryManager />
    </div>
  );
}
