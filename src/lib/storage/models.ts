import type { NGODoc } from "@/lib/types";
import type { ProposalDraft, RequirementsExtraction, ChecklistStatus } from "@/lib/schemas";

export type SavedChecklist = {
  id: string;
  title: string;
  createdAt: string;
  sector: string;
  region?: string;
  requirements: RequirementsExtraction;
  proposal: ProposalDraft;
  docs: NGODoc[];
  statusById?: Record<string, ChecklistStatus>;
  doneById?: Record<string, boolean>;
};

export const STORAGE_KEYS = {
  docs: "hidonor:docs",
  checklists: "hidonor:checklists",
  wizard: "hidonor:wizard",
};
