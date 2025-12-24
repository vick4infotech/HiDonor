import type { ChecklistItem } from "@/lib/schemas";
import type { NGODoc } from "@/lib/types";
import { findBestSnippets } from "@/lib/rag";
import type { EvidenceHit } from "@/lib/scoring";

function keywordsFromText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4)
    .slice(0, 12);
}

export function buildEvidenceMap(checklist: ChecklistItem[], docs: NGODoc[]) {
  const map: Record<string, EvidenceHit | undefined> = {};
  for (const item of checklist) {
    const keywords = keywordsFromText(`${item.description} ${item.evidence_needed}`);
    const best = findBestSnippets({ docs, keywords, limit: 1 })[0];
    if (best) {
      map[item.id] = { snippet: `(${best.docName}) ${best.snippet}`, docId: best.docId, docName: best.docName };
    } else {
      map[item.id] = { snippet: "Not found in uploaded docs." };
    }
  }
  return map;
}
