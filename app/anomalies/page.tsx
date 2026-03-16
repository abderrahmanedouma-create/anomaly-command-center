import { AnomalyTableView } from "@/components/anomaly-table-view";
import type { AnomalyListPayload } from "@/lib/contracts";
import { listAnomalies } from "@/lib/anomalies";

export const dynamic = "force-dynamic";

export default async function AnomaliesPage() {
  try {
    const initialPayload = await listAnomalies({
      sort: "days_overdue"
    });

    return <AnomalyTableView initialPayload={initialPayload} />;
  } catch (error) {
    console.error("Failed to load anomalies page", error);

    const fallbackPayload: AnomalyListPayload = {
      data: [],
      metrics: {
        totalActive: 0,
        criticalCount: 0,
        revenueAtRisk: 0,
        unassignedCount: 0
      }
    };

    return (
      <AnomalyTableView
        initialPayload={fallbackPayload}
        initialError="The anomaly database is still being prepared. Refresh in a moment or check the deployment database settings."
      />
    );
  }
}
