import { NextRequest, NextResponse } from "next/server";
import { createAnomaly, listAnomalies } from "@/lib/anomalies";
import { isValidAnomalyType, isValidSeverity, isValidStatus } from "@/lib/utils";
import { type SortOption } from "@/lib/contracts";

const validSortOptions = new Set<SortOption>(["days_overdue", "order_value", "newest"]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const severity = searchParams.get("severity");
    const search = searchParams.get("search");
    const sortParam = searchParams.get("sort") as SortOption | null;

    const payload = await listAnomalies({
      type: type && isValidAnomalyType(type) ? type : null,
      status: status && isValidStatus(status) ? status : null,
      severity: severity && isValidSeverity(severity) ? severity : null,
      search,
      sort: sortParam && validSortOptions.has(sortParam) ? sortParam : "days_overdue"
    });

    return NextResponse.json(payload);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load anomalies" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      externalOrderId?: string;
      customerName?: string;
      productName?: string;
      productVariant?: string | null;
      supplierName?: string;
      orderValue?: number | null;
      type?: string;
      severity?: string;
      description?: string | null;
      author?: string;
    };

    if (!body.externalOrderId?.trim() || !body.customerName?.trim() || !body.productName?.trim() || !body.supplierName?.trim()) {
      return NextResponse.json({ error: "Order ID, customer, product, and supplier are required." }, { status: 400 });
    }

    if (!body.type || !isValidAnomalyType(body.type)) {
      return NextResponse.json({ error: "Invalid anomaly type." }, { status: 400 });
    }

    if (!body.severity || !isValidSeverity(body.severity)) {
      return NextResponse.json({ error: "Invalid severity." }, { status: 400 });
    }

    const type = body.type;
    const severity = body.severity;

    const created = await createAnomaly({
      externalOrderId: body.externalOrderId.trim(),
      customerName: body.customerName.trim(),
      productName: body.productName.trim(),
      productVariant: body.productVariant?.trim() || null,
      supplierName: body.supplierName.trim(),
      orderValue: typeof body.orderValue === "number" ? body.orderValue : null,
      type,
      severity,
      description: body.description?.trim() || null,
      author: body.author
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create anomaly" },
      { status: 500 }
    );
  }
}
