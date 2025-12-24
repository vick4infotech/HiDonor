import type { NGODoc } from "@/lib/types";
import type { ProposalDraft, RequirementsExtraction } from "@/lib/schemas";

export async function apiExtractRequirements(args: {
  donorCall: string;
  sector: string;
  region?: string;
}): Promise<{ provider: string; data: RequirementsExtraction }> {
  const res = await fetch("/api/ai/requirements", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error ?? "Requirements extraction failed");
  return json;
}

export async function apiGenerateProposal(args: {
  sector: string;
  region?: string;
  requirements: RequirementsExtraction;
  docs: NGODoc[];
  intake?: Record<string, unknown>;
}): Promise<{ provider: string; data: ProposalDraft }> {
  const res = await fetch("/api/ai/proposal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error ?? "Proposal generation failed");
  return json;
}
