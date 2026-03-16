import { NextRequest, NextResponse } from "next/server";
import { resolveAnomaly } from "@/lib/anomalies";
import { isValidResolution } from "@/lib/utils";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;

  try {
    const body = (await request.json()) as {
      resolutionType?: string;
      notes?: string | null;
      author?: string;
    };

    if (!body.resolutionType || !isValidResolution(body.resolutionType)) {
      return NextResponse.json({ error: "Valid resolution type is required." }, { status: 400 });
    }

    const resolutionType = body.resolutionType;

    const resolved = await resolveAnomaly(id, {
      resolutionType,
      notes: body.notes?.trim() || null,
      author: body.author
    });

    return NextResponse.json(resolved);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to resolve anomaly";
    const status = message === "Anomaly not found" ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
