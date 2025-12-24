import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";

import {
  ProposalDraftSchema,
  RequirementsExtractionSchema,
  type ProposalDraft,
  type RequirementsExtraction,
} from "@/lib/schemas";
import type { NGODoc } from "@/lib/types";
import { findBestSnippets } from "@/lib/rag";

export type RequirementsInput = {
  donorCall: string;
  sector: string;
  region?: string;
};

export type ProposalInput = {
  requirements: RequirementsExtraction;
  sector: string;
  region?: string;
  intake?: Record<string, unknown>;
  docs: NGODoc[];
};

export interface AIProvider {
  name: string;
  extractRequirements(input: RequirementsInput): Promise<RequirementsExtraction>;
  generateProposal(input: ProposalInput): Promise<ProposalDraft>;
}

function pickKeywords(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4)
    .slice(0, 30);
  return Array.from(new Set(base));
}

export const MockProvider: AIProvider = {
  name: "mock",
  async extractRequirements(input) {
    const t = input.donorCall.toLowerCase();

    const focus: string[] = [];
    const map: Record<string, string[]> = {
      Health: ["health", "maternal", "hiv", "malaria", "clinic", "nutrition"],
      Education: ["education", "school", "teacher", "literacy", "learning"],
      Climate: ["climate", "resilience", "adaptation", "flood", "drought"],
      WASH: ["wash", "water", "sanitation", "hygiene"],
      Gender: ["gender", "women", "girls", "gbv", "safeguarding"],
      Livelihoods: ["livelihood", "jobs", "income", "microenterprise", "agriculture"],
    };
    for (const [k, words] of Object.entries(map)) {
      if (words.some((w) => t.includes(w))) focus.push(k);
    }
    if (focus.length === 0) focus.push(input.sector);

    const geos: string[] = [];
    const geoWords = [
      "africa",
      "nigeria",
      "kenya",
      "ghana",
      "uganda",
      "tanzania",
      "ethiopia",
      "south asia",
      "latin america",
    ];
    for (const g of geoWords) {
      if (t.includes(g)) geos.push(g[0].toUpperCase() + g.slice(1));
    }
    if (input.region) geos.unshift(input.region);
    if (geos.length === 0) geos.push("Global (country focus required)");

    const deadlines: string[] = [];
    const dateMatch = input.donorCall.match(
      /(\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{4}\b)/i
    );
    if (dateMatch?.[0]) deadlines.push(dateMatch[0]);
    if (t.includes("rolling")) deadlines.push("Rolling / periodic reviews");

    const budget: string[] = [];
    const moneyMatch = input.donorCall.match(/\$\s?\d[\d,]*(?:\.\d+)?/);
    if (moneyMatch?.[0]) budget.push(`Up to ${moneyMatch[0]}`);
    if (t.includes("co-financing") || t.includes("cost share")) budget.push("Cost-share / co-financing expected");

    const eligibility: string[] = [];
    if (t.includes("ngo") || t.includes("non-profit") || t.includes("nonprofit"))
      eligibility.push("Registered NGO / non-profit organization");
    if (t.includes("csos") || t.includes("civil society")) eligibility.push("Civil society organizations (CSOs)");
    if (eligibility.length === 0) eligibility.push("Eligible organizations as per donor guidance");

    const requiredSections: string[] = [
      "Organizational profile",
      "Program narrative",
      "Budget + budget narrative",
      "Monitoring & evaluation plan",
      "Risk & safeguarding approach",
    ];
    const evalCriteria: string[] = [
      "Relevance to donor priorities",
      "Feasibility and clarity of implementation plan",
      "Evidence of impact / M&E readiness",
      "Value for money",
      "Organizational capacity and governance",
    ];

    const checklist = [
      {
        id: "registration",
        description: "Provide proof of legal registration and governance documents.",
        evidence_needed: "Registration certificate; constitution/bylaws; board list.",
        weight: 12,
      },
      {
        id: "track_record",
        description: "Demonstrate relevant track record in the target sector/geography.",
        evidence_needed: "Project summaries; outcome metrics; references.",
        weight: 12,
      },
      {
        id: "budget",
        description: "Submit a compliant budget and budget narrative aligned to activities.",
        evidence_needed: "Line-item budget; narrative; procurement assumptions.",
        weight: 12,
      },
      {
        id: "me_plan",
        description: "Include a Monitoring & Evaluation (M&E) plan with indicators and data sources.",
        evidence_needed: "M&E framework; indicator table; baseline and targets.",
        weight: 12,
      },
      {
        id: "safeguarding",
        description: "Include safeguarding/child protection/PESEA commitments as applicable.",
        evidence_needed: "Safeguarding policy; reporting mechanism; staff training evidence.",
        weight: 10,
      },
      {
        id: "financials",
        description: "Provide recent audited financial statements or management accounts.",
        evidence_needed: "Audited statements (2 years); bank letter; controls narrative.",
        weight: 10,
      },
      {
        id: "risk_mgmt",
        description: "Describe risk management and mitigation (operational, fiduciary, security).",
        evidence_needed: "Risk register; mitigation plan; incident procedures.",
        weight: 10,
      },
      {
        id: "partnerships",
        description: "Clarify partnerships, roles, and local implementation capacity.",
        evidence_needed: "MOUs; partner profiles; roles/responsibilities matrix.",
        weight: 8,
      },
      {
        id: "compliance",
        description: "Confirm compliance with donor policies (AML/CFT, sanctions, data protection).",
        evidence_needed: "Compliance statement; policies; screening approach.",
        weight: 8,
      },
      {
        id: "sustainability",
        description: "Provide sustainability and scaling strategy beyond the grant.",
        evidence_needed: "Sustainability plan; government/community buy-in evidence.",
        weight: 6,
      },
    ];

    return RequirementsExtractionSchema.parse({
      eligibility,
      geography: geos,
      focus_areas: focus,
      deadlines,
      budget_constraints: budget,
      required_sections_attachments: requiredSections,
      evaluation_criteria: evalCriteria,
      compliance_checklist_items: checklist,
    });
  },

  async generateProposal(input) {
    const { requirements, docs, sector, region } = input;
    const donorKeywords = pickKeywords(requirements.evaluation_criteria.join(" "));
    const focusKeywords = requirements.focus_areas.flatMap((f) => pickKeywords(f));
    const geoKeywords = requirements.geography.flatMap((g) => pickKeywords(g));

    function section(key: any, title: string, base: string, keywords: string[]) {
      const citations = findBestSnippets({ docs, keywords, limit: 2 });
      const citeText =
        citations.length > 0
          ? `\n\nEvidence: ${citations
              .map((c) => `(${c.docName}) “${c.snippet.slice(0, 180)}…”`)
              .join(" ")}`
          : "";
      return {
        key,
        title,
        citations,
        content: base + citeText,
      };
    }

    const sections = [
      section(
        "executive_summary",
        "Executive Summary",
        `This proposal aligns with the donor's priorities in ${requirements.focus_areas.join(
          ", "
        )} and delivers measurable outcomes for communities in ${requirements.geography.join(
          ", "
        )}. We propose a time-bound intervention that is feasible, accountable, and compliant with donor requirements.`,
        [...donorKeywords, ...focusKeywords, ...geoKeywords]
      ),
      section(
        "problem_statement",
        "Problem Statement",
        `Communities in ${requirements.geography.join(
          ", "
        )} face persistent constraints related to ${requirements.focus_areas.join(
          ", "
        )}. These constraints reduce wellbeing and limit sustainable development outcomes. The problem is amplified by systemic barriers such as resource gaps, unequal access, and fragile service delivery.`,
        [...focusKeywords, ...geoKeywords]
      ),
      section(
        "objectives",
        "Objectives",
        `1) Deliver targeted services and support in ${requirements.geography.join(
          ", "
        )}.\n2) Strengthen community and partner capacity.\n3) Establish a robust measurement plan tied to donor evaluation criteria.`,
        ["objectives", ...focusKeywords]
      ),
      section(
        "theory_of_change",
        "Theory of Change",
        `If we deliver well-designed activities with trusted local partners, and track indicators rigorously, then beneficiaries will experience improved outcomes in ${requirements.focus_areas.join(
          ", "
        )}. Our change pathway connects inputs → activities → outputs → outcomes, with feedback loops for adaptive management.`,
        ["theory", "change", ...donorKeywords]
      ),
      section(
        "activities",
        "Activities",
        `Activities are organized into three workstreams:\nA) Community outreach and beneficiary selection\nB) Service delivery and capacity building\nC) Systems strengthening and coordination\n\nAll activities are designed to satisfy donor compliance checklist items and required sections/attachments.`,
        ["activities", "workstream", "training", ...focusKeywords]
      ),
      section(
        "monitoring_and_evaluation",
        "Monitoring & Evaluation",
        `We will track a small set of indicators with clear definitions, data sources, and targets. Data will be collected ethically and stored securely. We will report against donor evaluation criteria and use learning cycles to adjust implementation.`,
        ["indicator", "baseline", "target", "monitoring", "evaluation", "m&e"]
      ),
      section(
        "team",
        "Team",
        `The delivery team includes a Program Lead, M&E Lead, Finance & Compliance Officer, and field coordinators. Roles are aligned to fiduciary controls and safeguarding responsibilities.`,
        ["team", "governance", "finance", "compliance", "safeguarding"]
      ),
      section(
        "budget_narrative",
        "Budget Narrative",
        `The budget is activity-based and aligned with workstreams. Costs reflect local market rates, procurement rules, and value-for-money expectations. Any cost-share requirements are clearly documented.`,
        ["budget", "procurement", "cost", "value for money", "cost share"]
      ),
      section(
        "risks",
        "Risks",
        `Key risks (operational, fiduciary, contextual) are identified with mitigation measures. We will maintain an updated risk register and escalate incidents promptly.`,
        ["risk", "mitigation", "fiduciary", "security"]
      ),
      section(
        "sustainability",
        "Sustainability",
        `We will embed sustainability through local capacity strengthening, government/community alignment, and a scaling strategy that leverages partnerships and diversified funding.`,
        ["sustainability", "scaling", "partnership"]
      ),
    ];

    const outline = sections.map((s) => s.title);

    const full_text =
      `Hidonor Proposal Draft\n` +
      `Sector: ${sector}\n` +
      `Region: ${region ?? "Not specified"}\n\n` +
      sections.map((s) => `## ${s.title}\n\n${s.content}`).join("\n\n");

    return ProposalDraftSchema.parse({
      title: `${sector} Program Proposal`,
      sector,
      region,
      outline,
      sections,
      full_text,
    });
  },
};

export const OpenAIProvider: AIProvider = {
  name: "openai",
  async extractRequirements(input) {
    const prompt = [
      "You are an NGO fundraising assistant. Extract donor requirements from the provided call text.",
      "Return ONLY JSON matching the provided schema fields.",
      "",
      "Donor call text:",
      input.donorCall,
    ].join("\n");

    const result = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: RequirementsExtractionSchema,
      prompt,
    });

    return RequirementsExtractionSchema.parse(result.object);
  },

  async generateProposal(input) {
    const prompt = [
      "You are an NGO proposal writer. Draft a structured proposal aligned to donor requirements.",
      "Cite evidence from the NGO docs if provided; cite by quoting short snippets.",
      "Return ONLY JSON matching the schema.",
      "",
      `Sector: ${input.sector}`,
      `Region: ${input.region ?? ""}`,
      "",
      "Donor requirements (JSON):",
      JSON.stringify(input.requirements, null, 2),
      "",
      "NGO docs (text only; may be empty):",
      input.docs
        .filter((d) => d.kind === "text" && d.content)
        .map((d) => `--- ${d.name} ---\n${d.content?.slice(0, 4000)}`)
        .join("\n\n"),
    ].join("\n");

    const result = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: ProposalDraftSchema,
      prompt,
    });

    return ProposalDraftSchema.parse(result.object);
  },
};

export function getAIProvider(): AIProvider {
  const forceMock = process.env.HIDONOR_MOCK_MODE === "1";
  const key = process.env.OPENAI_API_KEY;
  if (!forceMock && key) return OpenAIProvider;
  return MockProvider;
}
