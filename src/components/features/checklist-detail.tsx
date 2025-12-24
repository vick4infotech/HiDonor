"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import { STORAGE_KEYS, type SavedChecklist } from "@/lib/storage/models";
import { useLocalStorageState } from "@/lib/storage/use-local-storage";
import type { ChecklistStatus } from "@/lib/schemas";
import { buildEvidenceMap } from "@/lib/evidence";
import { defaultStatusMap, deriveGapAnalysis } from "@/lib/scoring";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ChecklistTable } from "@/components/features/checklist-table";

export function ChecklistDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;
  const [items, setItems] = useLocalStorageState<SavedChecklist[]>(STORAGE_KEYS.checklists, []);
  const checklist = items.find((c) => c.id === id);

  const [statusById, setStatusById] = React.useState<Record<string, ChecklistStatus>>({});
  const [doneById, setDoneById] = React.useState<Record<string, boolean>>({});
  const [evidenceById, setEvidenceById] = React.useState<any>({});

  React.useEffect(() => {
    if (!checklist) return;
    setEvidenceById(buildEvidenceMap(checklist.requirements.compliance_checklist_items, checklist.docs));
    setStatusById(
      defaultStatusMap(checklist.requirements.compliance_checklist_items, checklist.statusById ?? {})
    );
    setDoneById(checklist.doneById ?? {});
  }, [checklist]);

  if (!checklist) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Checklist not found</CardTitle>
          <CardDescription>This checklist ID does not exist locally.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => router.push("/app/checklists")}>Back</Button>
        </CardContent>
      </Card>
    );
  }

  const gap = deriveGapAnalysis({
    checklist: checklist.requirements.compliance_checklist_items,
    statusById,
    evidenceById,
  });

  function save() {
    setItems((prev) =>
      prev.map((c) =>
        c.id === checklist.id ? { ...c, statusById, doneById } : c
      )
    );
    toast.success("Saved", { description: "Checklist status stored locally." });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{checklist.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {checklist.sector} • {checklist.region ?? "No region"} • Created{" "}
            {new Date(checklist.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/app/checklists")}>
            Back
          </Button>
          <Button onClick={save}>Save changes</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Readiness score</CardTitle>
          <CardDescription>
            Score updates as you mark requirements Met/Partial/Missing.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="font-medium">{gap.score}/100</div>
            <div className="text-muted-foreground">
              {gap.items.filter((i) => i.status === "Met").length} met •{" "}
              {gap.items.filter((i) => i.status !== "Met").length} to improve
            </div>
          </div>
          <Progress value={gap.score} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
          <CardDescription>Proposal, checklist, and fix plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="checklist">
            <TabsList>
              <TabsTrigger value="checklist">Checklist</TabsTrigger>
              <TabsTrigger value="fixes">Fix plan</TabsTrigger>
              <TabsTrigger value="proposal">Proposal</TabsTrigger>
            </TabsList>

            <TabsContent value="checklist">
              <ChecklistTable
                checklist={checklist.requirements.compliance_checklist_items}
                evidenceById={evidenceById}
                statusById={statusById}
                doneById={doneById}
                onChangeStatus={(itemId, next) =>
                  setStatusById((prev) => ({ ...prev, [itemId]: next }))
                }
                onToggleDone={(itemId) =>
                  setDoneById((prev) => ({ ...prev, [itemId]: !prev[itemId] }))
                }
              />
            </TabsContent>

            <TabsContent value="fixes">
              <div className="space-y-2">
                {gap.fix_plan.map((f) => (
                  <div key={f.id} className="rounded-2xl border p-4 text-sm">
                    {f.step}
                  </div>
                ))}
                {gap.fix_plan.length === 0 ? (
                  <div className="rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
                    Everything is marked as Met.
                  </div>
                ) : null}
              </div>
            </TabsContent>

            <TabsContent value="proposal">
              <div className="space-y-4">
                {checklist.proposal.sections.map((s) => (
                  <div key={s.key} className="rounded-2xl border p-4">
                    <div className="text-sm font-semibold">{s.title}</div>
                    <div className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                      {s.content}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
