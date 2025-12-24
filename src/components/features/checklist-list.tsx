"use client";

import * as React from "react";
import Link from "next/link";
import { useLocalStorageState } from "@/lib/storage/use-local-storage";
import { STORAGE_KEYS, type SavedChecklist } from "@/lib/storage/models";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ChecklistList() {
  const [items, setItems] = useLocalStorageState<SavedChecklist[]>(STORAGE_KEYS.checklists, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Saved checklists</CardTitle>
        <CardDescription>Stored locally in your browser for this MVP.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
            No saved checklists yet. Start a workflow in <Link className="underline" href="/app/new">/app/new</Link>.
          </div>
        ) : (
          <div className="grid gap-3">
            {items
              .slice()
              .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
              .map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl border px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{c.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {c.sector} • {c.region ?? "No region"} • {new Date(c.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/app/checklists/${c.id}`}>Open</Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== c.id))}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
