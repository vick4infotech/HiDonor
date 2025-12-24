import { NextResponse } from "next/server";
import { ProposalDraftSchema, RequirementsExtractionSchema } from "@/lib/schemas";
import { getAIProvider } from "@/lib/ai/providers";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sector = String(body?.sector ?? "General");
    const region = body?.region ? String(body.region) : undefined;
    const requirements = RequirementsExtractionSchema.parse(body?.requirements ?? {});
    const docs = Array.isArray(body?.docs) ? body.docs : [];

    const provider = getAIProvider();
    const proposal = await provider.generateProposal({
      requirements,
      sector,
      region,
      intake: body?.intake ?? {},
      docs,
    });

    const validated = ProposalDraftSchema.parse(proposal);
    return NextResponse.json({ provider: provider.name, data: validated });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to generate proposal.", details: err?.message ?? String(err) },
      { status: 500 }
    );
  }
}
