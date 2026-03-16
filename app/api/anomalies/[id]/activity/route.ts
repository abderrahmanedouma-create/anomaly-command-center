import { NextRequest, NextResponse } from "next/server";
import { addActivityNote, getAnomalyActivity } from "@/lib/anomalies";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;

  try {
    const activity = await getAnomalyActivity(id);
    return NextResponse.json(activity);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load activity" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;

  try {
    const body = (await request.json()) as {
      content?: string;
      author?: string;
    };

    if (!body.content?.trim()) {
      return NextResponse.json({ error: "Note content is required." }, { status: 400 });
    }

    const note = await addActivityNote(id, body.content.trim(), body.author);
    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create note" },
      { status: 500 }
    );
  }
}

