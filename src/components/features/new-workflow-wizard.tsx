"use client";

import * as React from "react";
import { nanoid } from "nanoid";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { SECTORS } from "@/lib/constants";
import type { NGODoc } from "@/lib/types";
import type { ChecklistStatus, ProposalDraft, RequirementsExtraction } from "@/lib/schemas";
import { apiExtractRequirements, apiGenerateProposal } from "@/lib/client-ai";
import { buildEvidenceMap } from "@/lib/evidence";
import { defaultStatusMap, deriveGapAnalysis } from "@/lib/scoring";
import { STORAGE_KEYS, type SavedChecklist } from "@/lib/storage/models";
import { useLocalStorageState } from "@/lib/storage/use-local-storage";
import { parseClientFile } from "@/lib/files";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ChecklistTable } from "@/components/features/checklist-table";

type Step = 1 | 2 | 3;

export function NewWorkflowWizard() {
  const [step, setStep] = React.useState<Step>(1);
  const [sector, setSector] = React.useState("Health");
  const [region, setRegion] = React.useState("");
  const [donorCall, setDonorCall] = React.useState("");
  const [libraryDocs, setLibraryDocs] = useLocalStorageState<NGODoc[]>(STORAGE_KEYS.docs, []);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const selectedDocs = React.useMemo(
    () => libraryDocs.filter((d) => selectedIds.includes(d.id)),
    [libraryDocs, selectedIds]
  );

  const [checklists, setChecklists] = useLocalStorageState<SavedChecklist[]>(
    STORAGE_KEYS.checklists,
    []
  );

  const [loading, setLoading] = React.useState(false);
  const [requirements, setRequirements] = React.useState<RequirementsExtraction | null>(null);
  const [proposal, setProposal] = React.useState<ProposalDraft | null>(null);
  const [statusById, setStatusById] = React.useState<Record<string, ChecklistStatus>>({});
  const [doneById, setDoneById] = React.useState<Record<string, boolean>>({});
  const [evidenceById, setEvidenceById] = React.useState<any>({});

  const canNext1 = donorCall.trim().length > 40;

  async function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    const parsed: NGODoc[] = [];
    for (const file of Array.from(fileList)) {
      const doc = await parseClientFile(file);
      parsed.push(doc);
    }
    setLibraryDocs((prev) => [...prev, ...parsed]);
    toast.success("Added to library", { description: `${parsed.length} file(s) added.` });
  }

  async function generate() {
    if (!donorCall.trim()) return;
    try {
      setLoading(true);
      const r = await apiExtractRequirements({ donorCall, sector, region: region || undefined });
      const p = await apiGenerateProposal({
        sector,
        region: region || undefined,
        requirements: r.data,
        docs: selectedDocs,
      });

      const evidence = buildEvidenceMap(r.data.compliance_checklist_items, selectedDocs);
      const initial: Partial<Record<string, ChecklistStatus>> = {};
      for (const item of r.data.compliance_checklist_items) {
        const hit = evidence[item.id]?.snippet ?? "";
        initial[item.id] = hit.startsWith("Not found") ? "Missing" : "Partial";
      }

      setRequirements(r.data);
      setProposal(p.data);
      setEvidenceById(evidence);
      setStatusById(defaultStatusMap(r.data.compliance_checklist_items, initial));
      setDoneById({});
      setStep(3);
      toast.success("Generated", { description: `Provider: ${r.provider} / ${p.provider}` });
    } catch (e: any) {
      toast.error("Failed", { description: e?.message ?? "Could not generate outputs." });
    } finally {
      setLoading(false);
    }
  }

  const gap = React.useMemo(() => {
    if (!requirements) return null;
    return deriveGapAnalysis({
      checklist: requirements.compliance_checklist_items,
      statusById,
      evidenceById,
    });
  }, [requirements, statusById, evidenceById]);

  function saveChecklist() {
    if (!requirements || !proposal) return;
    const title = `${sector} checklist`;
    const saved: SavedChecklist = {
      id: nanoid(),
      title,
      createdAt: new Date().toISOString(),
      sector,
      region: region || undefined,
      requirements,
      proposal,
      docs: selectedDocs,
      statusById,
      doneById,
    };
    setChecklists((prev) => [saved, ...prev]);
    toast.success("Saved", { description: "Checklist stored locally." });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <StepPill active={step === 1}>1) Intake</StepPill>
        <StepPill active={step === 2}>2) Docs</StepPill>
        <StepPill active={step === 3}>3) Results</StepPill>
      </div>

      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>Step 1 — Intake</CardTitle>
            <CardDescription>Select sector, add a region (optional), and paste the donor call.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <div className="text-sm font-medium">Sector</div>
              <div className="flex flex-wrap gap-2">
                {SECTORS.slice(0, 6).map((s) => (
                  <Button
                    key={s}
                    type="button"
                    variant={sector === s ? "default" : "outline"}
                    onClick={() => setSector(s)}
                    className="h-9"
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Region (optional)</div>
              <Input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="West Africa" />
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Donor call text</div>
              <Textarea
                value={donorCall}
                onChange={(e) => setDonorCall(e.target.value)}
                className="min-h-[220px]"
                placeholder="Paste the donor call / RFP text here…"
              />
              <div className="text-xs text-muted-foreground">
                Tip: include evaluation criteria, required attachments, deadlines, and budgets if available.
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" disabled={!canNext1} onClick={() => setStep(2)}>
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <CardHeader>
            <CardTitle>Step 2 — Choose documents</CardTitle>
            <CardDescription>
              Select from your library or upload new docs. PDFs are accepted but not parsed in this MVP.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer">
                <input type="file" className="hidden" multiple accept=".txt,.md,.markdown,.pdf" onChange={(e) => addFiles(e.target.files)} />
                <Button type="button" variant="outline">Upload to library</Button>
              </label>
              <div className="text-sm text-muted-foreground">{selectedIds.length} selected</div>
            </div>

            {libraryDocs.length === 0 ? (
              <div className="rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
                No library docs yet. Upload files or visit <span className="font-medium">Docs</span>.
              </div>
            ) : (
              <div className="grid gap-2">
                {libraryDocs.map((d) => (
                  <label key={d.id} className="flex items-start gap-3 rounded-2xl border px-4 py-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-primary"
                      checked={selectedIds.includes(d.id)}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                        )
                      }
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{d.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {d.kind.toUpperCase()} • {(d.size / 1024).toFixed(1)} KB
                        {d.note ? ` • ${d.note}` : ""}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button type="button" onClick={generate} disabled={loading}>
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating…
                  </span>
                ) : (
                  "Generate"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 3 && requirements && proposal && gap ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Readiness score</CardTitle>
              <CardDescription>Update checklist statuses for live scoring. Save when ready.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="font-medium">{gap.score}/100</div>
                <div className="text-muted-foreground">
                  Docs used: {selectedDocs.length}
                </div>
              </div>
              <Progress value={gap.score} />
              <div className="flex flex-wrap gap-2 pt-2">
                <Button onClick={saveChecklist}>Save checklist</Button>
                <Button variant="outline" onClick={() => setStep(2)}>
                  Back to docs
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Outputs</CardTitle>
              <CardDescription>Proposal + checklist + fix plan.</CardDescription>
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
                    checklist={requirements.compliance_checklist_items}
                    evidenceById={evidenceById}
                    statusById={statusById}
                    doneById={doneById}
                    onChangeStatus={(itemId, next) => setStatusById((prev) => ({ ...prev, [itemId]: next }))}
                    onToggleDone={(itemId) => setDoneById((prev) => ({ ...prev, [itemId]: !prev[itemId] }))}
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
                    {proposal.sections.map((s) => (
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
      ) : null}
    </div>
  );
}

function StepPill({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <div
      className={
        active
          ? "rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground"
          : "rounded-full border px-3 py-1 text-sm text-muted-foreground"
      }
    >
      {children}
    </div>
  );
}
