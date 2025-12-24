import { z } from "zod";

export const ChecklistItemSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  evidence_needed: z.string().min(1),
  weight: z.number().min(0).max(100),
});

export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;

export const RequirementsExtractionSchema = z.object({
  eligibility: z.array(z.string()).default([]),
  geography: z.array(z.string()).default([]),
  focus_areas: z.array(z.string()).default([]),
  deadlines: z.array(z.string()).default([]),
  budget_constraints: z.array(z.string()).default([]),
  required_sections_attachments: z.array(z.string()).default([]),
  evaluation_criteria: z.array(z.string()).default([]),
  compliance_checklist_items: z.array(ChecklistItemSchema).min(1),
});

export type RequirementsExtraction = z.infer<typeof RequirementsExtractionSchema>;

export const ProposalSectionKeySchema = z.enum([
  "executive_summary",
  "problem_statement",
  "objectives",
  "theory_of_change",
  "activities",
  "monitoring_and_evaluation",
  "team",
  "budget_narrative",
  "risks",
  "sustainability",
]);

export type ProposalSectionKey = z.infer<typeof ProposalSectionKeySchema>;

export const ProposalSectionSchema = z.object({
  key: ProposalSectionKeySchema,
  title: z.string(),
  content: z.string(),
  citations: z
    .array(
      z.object({
        docId: z.string().min(1),
        docName: z.string().min(1),
        snippet: z.string().min(1),
      })
    )
    .default([]),
});

export const ProposalDraftSchema = z.object({
  title: z.string().min(1),
  sector: z.string().min(1),
  region: z.string().optional(),
  outline: z.array(z.string()).min(1),
  sections: z.array(ProposalSectionSchema).min(1),
  full_text: z.string().min(1),
});

export type ProposalDraft = z.infer<typeof ProposalDraftSchema>;

export const ChecklistStatusSchema = z.enum(["Met", "Partial", "Missing"]);
export type ChecklistStatus = z.infer<typeof ChecklistStatusSchema>;

export const GapItemSchema = z.object({
  id: z.string(),
  status: ChecklistStatusSchema,
  evidence_snippet: z.string(),
  suggested_fix: z.string(),
});

export const GapAnalysisSchema = z.object({
  items: z.array(GapItemSchema),
  score: z.number().min(0).max(100),
  fix_plan: z.array(
    z.object({
      id: z.string(),
      step: z.string(),
    })
  ),
});

export type GapAnalysis = z.infer<typeof GapAnalysisSchema>;
