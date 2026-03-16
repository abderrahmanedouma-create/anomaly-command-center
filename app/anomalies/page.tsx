import { AnomalyTableView } from "@/components/anomaly-table-view";
import { listAnomalies } from "@/lib/anomalies";

export const dynamic = "force-dynamic";

export default async function AnomaliesPage() {
  const initialPayload = await listAnomalies({
    sort: "days_overdue"
  });

  return <AnomalyTableView initialPayload={initialPayload} />;
}
