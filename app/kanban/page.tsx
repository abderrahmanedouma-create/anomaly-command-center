import { KanbanBoardView } from "@/components/kanban-board-view";
import { listAnomalies } from "@/lib/anomalies";

export const dynamic = "force-dynamic";

export default async function KanbanPage() {
  const initialPayload = await listAnomalies({
    sort: "days_overdue"
  });

  return <KanbanBoardView initialData={initialPayload.data} />;
}
