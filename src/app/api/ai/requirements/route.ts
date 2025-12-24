import { NextResponse } from "next/server";
import { RequirementsExtractionSchema } from "@/lib/schemas";
import { getAIProvider } from "@/lib/ai/providers";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const donorCall = String(body?.donorCall ?? "");
    const sector = String(body?.sector ?? "General");
    const region = body?.region ? String(body.region) : undefined;

    if (!donorCall.trim()) {
      return NextResponse.json({ error: "Missing donor call text." }, { status: 400 });
    }

    const provider = getAIProvider();
    const extracted = await provider.extractRequirements({ donorCall, sector, region });
    const validated = RequirementsExtractionSchema.parse(extracted);

    return NextResponse.json({ provider: provider.name, data: validated });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to extract requirements.", details: err?.message ?? String(err) },
      { status: 500 }
    );
  }
}
