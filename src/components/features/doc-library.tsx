"use client";

import * as React from "react";
import { nanoid } from "nanoid";
import { toast } from "sonner";

import type { NGODoc } from "@/lib/types";
import { parseClientFile } from "@/lib/files";
import { SAMPLE_DOCS } from "@/lib/mock-data";
import { STORAGE_KEYS } from "@/lib/storage/models";
import { useLocalStorageState } from "@/lib/storage/use-local-storage";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function DocLibraryManager() {
  const [docs, setDocs] = useLocalStorageState<NGODoc[]>(STORAGE_KEYS.docs, []);

  async function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    const parsed: NGODoc[] = [];
    for (const file of Array.from(fileList)) {
      const doc = await parseClientFile(file);
      parsed.push(doc);
    }
    setDocs((prev) => [...prev, ...parsed]);
    toast.success("Added documents", { description: `${parsed.length} file(s) added.` });
  }

  function importSample() {
    const now = new Date().toISOString();
    const sample: NGODoc[] = SAMPLE_DOCS.map((d) => ({
      id: nanoid(),
      name: d.name,
      kind: d.kind,
      content: d.content,
      size: d.content.length,
      addedAt: now,
    }));
    setDocs(sample);
    toast.message("Loaded sample library docs");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Document library</CardTitle>
        <CardDescription>
          Store your reusable NGO docs locally (profiles, policies, M&E frameworks, budgets). Used by the wizard
          and checklist generator.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="cursor-pointer">
            <input
              type="file"
              className="hidden"
              multiple
              accept=".txt,.md,.markdown,.pdf"
              onChange={(e) => addFiles(e.target.files)}
            />
            <Button type="button" variant="outline">
              Upload docs
            </Button>
          </label>
          <Button type="button" variant="outline" onClick={importSample}>
            Import sample docs
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setDocs([]);
              toast.message("Library cleared");
            }}
          >
            Clear library
          </Button>
          <div className="text-sm text-muted-foreground">
            {docs.length} document{docs.length === 1 ? "" : "s"}
          </div>
        </div>

        {docs.length === 0 ? (
          <div className="rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
            Add .txt/.md files for best results. PDFs are accepted but not parsed in this MVP.
          </div>
        ) : (
          <div className="grid gap-2">
            {docs.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-2xl border px-4 py-3">
                <div>
                  <div className="text-sm font-medium">{d.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {d.kind.toUpperCase()} • {(d.size / 1024).toFixed(1)} KB • Added{" "}
                    {new Date(d.addedAt).toLocaleDateString()}
                    {d.note ? ` • ${d.note}` : ""}
                  </div>
                </div>
                <Button type="button" variant="ghost" onClick={() => setDocs((prev) => prev.filter((x) => x.id !== d.id))}>
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
