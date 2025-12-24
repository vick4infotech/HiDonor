"use client";

import * as React from "react";
import { nanoid } from "nanoid";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

import { SECTORS } from "@/lib/constants";
import type { NGODoc } from "@/lib/types";
import type { ProposalDraft, RequirementsExtraction, ChecklistStatus } from "@/lib/schemas";
import { SAMPLE_DONOR_CALL, SAMPLE_DOCS } from "@/lib/mock-data";
import { parseClientFile } from "@/lib/files";
import { apiExtractRequirements, apiGenerateProposal } from "@/lib/client-ai";
import { buildEvidenceMap } from "@/lib/evidence";
import { defaultStatusMap, deriveGapAnalysis, type EvidenceHit } from "@/lib/scoring";

import { ChecklistTable } from "@/components/features/checklist-table";

type GenerationState =
  | { status: "idle" }
  | { status: "loading"; step: "requirements" | "proposal" }
  | {
      status: "ready";
      provider: string;
      requirements: RequirementsExtraction;
      proposal: ProposalDraft;
      evidenceById: Record<string, EvidenceHit | undefined>;
      statusById: Record<string, ChecklistStatus>;
      doneById: Record<string, boolean>;
    }
  | { status: "error"; message: string };

export function GenerationWorkbench({
  title = "Interactive demo",
  showRegion = true,
  onSaveChecklist,
}: {
  title?: string;
  showRegion?: boolean;
  onSaveChecklist?: (payload: {
    requirements: RequirementsExtraction;
    proposal: ProposalDraft;
    docs: NGODoc[];
    sector: string;
    region?: string;
  }) => void;
}) {
  const [sector, setSector] = React.useState<string>("Health");
  const [region, setRegion] = React.useState<string>("");
  const [donorCall, setDonorCall] = React.useState<string>("");
  const [docs, setDocs] = React.useState<NGODoc[]>([]);
  const [state, setState] = React.useState<GenerationState>({ status: "idle" });

  const score = React.useMemo(() => {
    if (state.status !== "ready") return 0;
    const analysis = deriveGapAnalysis({
      checklist: state.requirements.compliance_checklist_items,
      statusById: state.statusById,
      evidenceById: state.evidenceById,
    });
    return analysis.score;
  }, [state]);

  async function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    const parsed: NGODoc[] = [];
    for (const file of Array.from(fileList)) {
      try {
        const doc = await parseClientFile(file);
        parsed.push(doc);
      } catch {
        // ignore
      }
    }
    setDocs((prev) => [...prev, ...parsed]);
  }

  function useSampleCall() {
    setDonorCall(SAMPLE_DONOR_CALL);
    toast.message("Loaded sample donor call");
  }

  function useSampleDocs() {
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
    toast.message("Loaded sample NGO docs");
  }

  function clearAll() {
    setDonorCall("");
    setDocs([]);
    setState({ status: "idle" });
  }

  async function run() {
    try {
      if (!donorCall.trim()) {
        toast.error("Paste a donor call to continue");
        return;
      }
      setState({ status: "loading", step: "requirements" });
      const r = await apiExtractRequirements({ donorCall, sector, region: region || undefined });
      setState({ status: "loading", step: "proposal" });
      const p = await apiGenerateProposal({
        sector,
        region: region || undefined,
        requirements: r.data,
        docs,
        intake: {},
      });

      const evidenceById = buildEvidenceMap(r.data.compliance_checklist_items, docs);
      const initialStatus: Partial<Record<string, ChecklistStatus>> = {};
      for (const item of r.data.compliance_checklist_items) {
        const hit = evidenceById[item.id]?.snippet ?? "";
        if (hit.startsWith("Not found")) initialStatus[item.id] = "Missing";
        else initialStatus[item.id] = "Partial";
      }
      const statusById = defaultStatusMap(r.data.compliance_checklist_items, initialStatus);
      const doneById: Record<string, boolean> = {};

      setState({
        status: "ready",
        provider: `${r.provider} / ${p.provider}`,
        requirements: r.data,
        proposal: p.data,
        evidenceById,
        statusById,
        doneById,
      });
    } catch (e: any) {
      setState({ status: "error", message: e?.message ?? "Something went wrong." });
    }
  }

  const ready = state.status === "ready";

  const gap = React.useMemo(() => {
    if (!ready) return null;
    return deriveGapAnalysis({
      checklist: state.requirements.compliance_checklist_items,
      statusById: state.statusById,
      evidenceById: state.evidenceById,
    });
  }, [ready, state]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            Paste a donor call, add your NGO docs (.txt/.md), and generate a proposal + checklist. If no AI key
            is configured, the app runs in deterministic mock mode.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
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
            {showRegion ? (
              <div className="space-y-2">
                <div className="text-sm font-medium">Region (optional)</div>
                <Input
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="West Africa"
                />
                <div className="text-xs text-muted-foreground">
                  Used for context only. Keep donor info public and institutional.
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-medium">Donor call text</div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={useSampleCall}>
                  Use sample
                </Button>
                <Button type="button" variant="ghost" onClick={clearAll}>
                  Clear
                </Button>
              </div>
            </div>
            <Textarea
              value={donorCall}
              onChange={(e) => setDonorCall(e.target.value)}
              placeholder="Paste the donor call / RFP text here…"
              className="min-h-[180px]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-medium">NGO documents</div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={useSampleDocs}>
                  Use sample docs
                </Button>
                <label className="cursor-pointer">
                  <input
                    type="file"
                    className="hidden"
                    multiple
                    accept=".txt,.md,.markdown,.pdf"
                    onChange={(e) => addFiles(e.target.files)}
                  />
                  <Button type="button" variant="outline">Upload</Button>
                </label>
              </div>
            </div>

            {docs.length === 0 ? (
              <div className="rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
                Upload .txt/.md docs for better evidence citations. PDFs are accepted but not parsed in this MVP.
              </div>
            ) : (
              <div className="grid gap-2">
                {docs.map((d) => (
                  <div key={d.id} className="flex items-center justify-between rounded-2xl border px-4 py-3">
                    <div>
                      <div className="text-sm font-medium">{d.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {d.kind.toUpperCase()} • {(d.size / 1024).toFixed(1)} KB
                        {d.note ? ` • ${d.note}` : ""}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setDocs((prev) => prev.filter((x) => x.id !== d.id))}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={run} disabled={state.status === "loading"}>
              {state.status === "loading" ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating…
                </span>
              ) : (
                "Generate Proposal + Checklist"
              )}
            </Button>

            {ready && onSaveChecklist ? (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  onSaveChecklist({
                    requirements: state.requirements,
                    proposal: state.proposal,
                    docs,
                    sector,
                    region: region || undefined,
                  })
                }
              >
                Save to checklists
              </Button>
            ) : null}

            {state.status === "loading" ? (
              <div className="text-sm text-muted-foreground">
                Step: {state.step === "requirements" ? "Extracting requirements" : "Drafting proposal"}
              </div>
            ) : null}

            {state.status === "error" ? (
              <div className="text-sm text-destructive">{state.message}</div>
            ) : null}
          </div>

          {ready ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="font-medium">Readiness score</div>
                <div className="text-muted-foreground">{score}/100</div>
              </div>
              <Progress value={score} />
              <div className="text-xs text-muted-foreground">
                Provider: {state.provider}. Adjust statuses in the checklist for live scoring.
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {ready ? (
        <Card>
          <CardHeader>
            <CardTitle>Outputs</CardTitle>
            <CardDescription>
              Proposal and checklist are fully editable (client-only). Evidence citations are simple keyword matches over your uploaded text docs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="proposal">
              <TabsList>
                <TabsTrigger value="proposal">Proposal</TabsTrigger>
                <TabsTrigger value="checklist">Checklist</TabsTrigger>
                <TabsTrigger value="fixes">Fix plan</TabsTrigger>
              </TabsList>

              <TabsContent value="proposal">
                <div className="space-y-6">
                  {state.proposal.sections.map((s) => (
                    <div key={s.key} className="rounded-2xl border p-4">
                      <div className="text-sm font-semibold">{s.title}</div>
                      <div className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                        {s.content}
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="checklist">
                <ChecklistTable
                  checklist={state.requirements.compliance_checklist_items}
                  evidenceById={state.evidenceById}
                  statusById={state.statusById}
                  doneById={state.doneById}
                  onChangeStatus={(id, next) =>
                    setState((prev) =>
                      prev.status !== "ready"
                        ? prev
                        : { ...prev, statusById: { ...prev.statusById, [id]: next } }
                    )
                  }
                  onToggleDone={(id) =>
                    setState((prev) =>
                      prev.status !== "ready"
                        ? prev
                        : { ...prev, doneById: { ...prev.doneById, [id]: !prev.doneById[id] } }
                    )
                  }
                />
              </TabsContent>

              <TabsContent value="fixes">
                {gap ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
                      Focus on the highest-weight missing items first. This plan is generated from your current checklist statuses.
                    </div>
                    <div className="space-y-2">
                      {gap.fix_plan.map((f) => (
                        <div key={f.id} className="rounded-2xl border p-4 text-sm">
                          {f.step}
                        </div>
                      ))}
                      {gap.fix_plan.length === 0 ? (
                        <div className="rounded-2xl border p-4 text-sm text-muted-foreground">
                          Everything is marked as Met. Nice.
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
