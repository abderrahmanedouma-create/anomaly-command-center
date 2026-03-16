import { NextRequest, NextResponse } from "next/server";
import { updateAnomaly } from "@/lib/anomalies";
import { isValidSeverity, isValidStatus } from "@/lib/utils";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;

  try {
    const body = (await request.json()) as {
      status?: string;
      severity?: string;
      assignedTo?: string | null;
      author?: string;
    };

    if (body.status && !isValidStatus(body.status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    if (body.severity && !isValidSeverity(body.severity)) {
      return NextResponse.json({ error: "Invalid severity." }, { status: 400 });
    }

    const status = body.status && isValidStatus(body.status) ? body.status : undefined;
    const severity = body.severity && isValidSeverity(body.severity) ? body.severity : undefined;

    const updated = await updateAnomaly(id, {
      status,
      severity,
      assignedTo: typeof body.assignedTo === "string" || body.assignedTo === null ? body.assignedTo : undefined,
      author: body.author
    });

    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update anomaly";
    const status = message === "Anomaly not found" ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
