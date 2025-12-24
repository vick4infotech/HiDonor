import type { ChecklistItem, ChecklistStatus, GapAnalysis } from "@/lib/schemas";

export function statusToFactor(status: ChecklistStatus): number {
  switch (status) {
    case "Met":
      return 1;
    case "Partial":
      return 0.5;
    case "Missing":
      return 0;
    default:
      return 0;
  }
}

export function computeScore(
  checklist: ChecklistItem[],
  statusById: Record<string, ChecklistStatus>
): number {
  const totalWeight = checklist.reduce((sum, i) => sum + (i.weight ?? 0), 0) || 1;
  const earned = checklist.reduce((sum, i) => {
    const s = statusById[i.id] ?? "Missing";
    return sum + statusToFactor(s) * (i.weight ?? 0);
  }, 0);

  return Math.round((earned / totalWeight) * 100);
}

export function defaultStatusMap(
  checklist: ChecklistItem[],
  initial: Partial<Record<string, ChecklistStatus>> = {}
): Record<string, ChecklistStatus> {
  const map: Record<string, ChecklistStatus> = {};
  for (const item of checklist) {
    map[item.id] = initial[item.id] ?? "Missing";
  }
  return map;
}

export type EvidenceHit = {
  snippet: string;
  docId?: string;
  docName?: string;
};

export function deriveGapAnalysis(args: {
  checklist: ChecklistItem[];
  statusById: Record<string, ChecklistStatus>;
  evidenceById: Record<string, EvidenceHit | undefined>;
}): GapAnalysis {
  const { checklist, statusById, evidenceById } = args;
  const score = computeScore(checklist, statusById);

  const items = checklist.map((c) => {
    const status = statusById[c.id] ?? "Missing";
    const evidence = evidenceById[c.id]?.snippet?.trim() || "Not found in uploaded docs.";
    const suggested_fix =
      status === "Met"
        ? "Keep this evidence clearly referenced in the application."
        : status === "Partial"
        ? "Strengthen coverage: add a concrete example, metric, or supporting document."
        : "Create or collect the required evidence (policy, registration, M&E data, budget details).";

    return {
      id: c.id,
      status,
      evidence_snippet: evidence,
      suggested_fix,
    };
  });

  const fix_plan = items
    .filter((i) => i.status !== "Met")
    .slice(0, 8)
    .map((i, idx) => ({
      id: i.id,
      step: `${idx + 1}. ${i.suggested_fix}`,
    }));

  return { items, score, fix_plan };
}
